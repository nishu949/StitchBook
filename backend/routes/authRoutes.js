import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";

const router = express.Router();
const REFRESH_COOKIE = "ownerRefreshToken";
const REFRESH_TOKEN_LIFETIME = 7 * 24 * 60 * 60 * 1000;

const createRefreshToken = () => crypto.randomBytes(64).toString("hex");
const hashRefreshToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const getRefreshToken = (req) => {
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${REFRESH_COOKIE}=`));
  return cookie ? cookie.slice(REFRESH_COOKIE.length + 1) : "";
};

const refreshCookieOptions = (req) => {
  const isSecure = req.secure || req.headers["x-forwarded-proto"] === "https";
  return {
    httpOnly: true,
    secure: Boolean(isSecure),
    sameSite: isSecure ? "none" : "lax",
    path: "/api/auth",
    maxAge: REFRESH_TOKEN_LIFETIME,
  };
};

const clearRefreshCookie = (req, res) => {
  const { maxAge, ...options } = refreshCookieOptions(req);
  res.clearCookie(REFRESH_COOKIE, options);
};

// post /api/auth/login
router.post(
  "/login",
  [body("email").isEmail(), body("password").notEmpty()],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: "Invalid credentials" });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ message: "Invalid credentials" });

      // JWT payload holds id + role -> used by protect + allowRoles
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: user.role === "owner" ? "15m" : "7d" }
      );

      if (user.role === "owner") {
        const refreshToken = createRefreshToken();
        await User.updateOne(
          { _id: user._id, role: "owner" },
          {
            $set: {
              refreshTokenHash: hashRefreshToken(refreshToken),
              refreshTokenExpiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME),
            },
          }
        );
        res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions(req));
      }

      res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
    } catch (err) { next(err); }
  }
);

// post /api/auth/refresh - Owner-only refresh token rotation
router.post("/refresh", async (req, res, next) => {
  try {
    const refreshToken = getRefreshToken(req);
    if (!refreshToken) {
      clearRefreshCookie(req, res);
      return res.status(401).json({ message: "Refresh token required" });
    }

    const oldHash = hashRefreshToken(refreshToken);
    const user = await User.findOne({
      role: "owner",
      refreshTokenHash: oldHash,
      refreshTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      clearRefreshCookie(req, res);
      return res.status(401).json({ message: "Refresh token invalid or expired" });
    }

    const nextRefreshToken = createRefreshToken();
    const nextRefreshTokenHash = hashRefreshToken(nextRefreshToken);
    const nextExpiry = new Date(Date.now() + REFRESH_TOKEN_LIFETIME);

    // Match the old hash during update so a rotated/reused token cannot succeed twice.
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        role: "owner",
        refreshTokenHash: oldHash,
        refreshTokenExpiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshTokenHash: nextRefreshTokenHash,
          refreshTokenExpiresAt: nextExpiry,
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(401).json({ message: "Refresh token invalid or already used" });
    }

    const token = jwt.sign(
      { id: updatedUser._id, role: updatedUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    res.cookie(REFRESH_COOKIE, nextRefreshToken, refreshCookieOptions(req));
    return res.json({ token });
  } catch (err) { next(err); }
});

// post /api/auth/logout - invalidate the current Owner refresh token
router.post("/logout", async (req, res, next) => {
  try {
    const refreshToken = getRefreshToken(req);
    if (refreshToken) {
      await User.updateOne(
        { role: "owner", refreshTokenHash: hashRefreshToken(refreshToken) },
        { $unset: { refreshTokenHash: "", refreshTokenExpiresAt: "" } }
      );
    }
    clearRefreshCookie(req, res);
    return res.json({ message: "Logged out" });
  } catch (err) { next(err); }
});

export default router;
