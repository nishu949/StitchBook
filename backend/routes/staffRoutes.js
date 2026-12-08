import express from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();

// POST /api/staff  (owner creates staff)
router.post(
  "/",
  protect,
  allowRoles("owner"),
  [body("name").notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 })],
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
    } catch (err) { next(err); }
  }
);

export default router;