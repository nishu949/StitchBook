import express from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

// GET /api/staff (owner lists staff accounts)
router.get("/", protect, allowRoles("owner"), async (req, res, next) => {
  try {
    const staff = await User.find({ role: "staff" }).select("name email").sort({ name: 1 });
    res.json(staff);
  } catch (err) {
    next(err);
  }
});

// POST /api/staff (owner creates staff)
router.post(
  "/",
  protect,
  allowRoles("owner"),
  [
    body("name").trim().notEmpty(),
    body("email").trim().isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { name, email, password } = req.body;
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: "Email already in use" });

      const hashed = await bcrypt.hash(password, 10);
      const staff = await User.create({ name, email, password: hashed, role: "staff" });
      res.status(201).json({ id: staff._id, name: staff.name, email: staff.email });
    } catch (err) {
      if (err.code === 11000) return res.status(400).json({ message: "Email already in use" });
      next(err);
    }
  }
);

export default router;
