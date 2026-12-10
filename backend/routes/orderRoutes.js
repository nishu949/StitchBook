import express from "express";
import { nanoid } from "nanoid";
import { body, validationResult } from "express-validator";
import Order from "../models/Order.js";
import MeasurementSet from "../models/MeasurementSet.js";
import User from "../models/User.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
const STAGES = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];

// POST /api/orders  (owner only)
router.post(
  "/",
  protect,
  allowRoles("owner"),
  [
    body("customerId").notEmpty(),
    body("garmentType").isIn(["Blouse", "Kurta", "Shirt"]),
    body("deliveryDate").isISO8601().withMessage("Please select a valid date.").bail().custom((value) => value.slice(0, 10) >= new Date().toISOString().slice(0, 10)).withMessage("Past dates are not allowed."),
    body("price").custom((value) => {
      const price = String(value);
      if (price.startsWith("-") && Number(price) < 0) throw new Error("Price cannot be negative.");
      if (!/^\d+(?:\.\d+)?$/.test(price) || !Number.isFinite(Number(price))) {
        throw new Error("Please enter a valid price.");
      }
      return true;
    }),
    body("advance").optional({ values: "falsy" }).isFloat({ min: 0 }),
    body("advance").optional({ values: "falsy" }).custom((value, { req }) => Number(value || 0) <= Number(req.body.price))
      .withMessage("Advance cannot be greater than the order price"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { customerId, garmentType, assignedTo, deliveryDate, price, advance } = req.body;

      // An assigned account must be a staff member.
      if (assignedTo) {
        const staff = await User.findOne({ _id: assignedTo, role: "staff" });
        if (!staff) return res.status(400).json({ message: "Please select a valid staff member" });
      }

      // Auto-fill: find latest measurement set for that garment
      const latestSet = await MeasurementSet.findOne({ customerId, garmentType }).sort({ createdAt: -1 });
      if (!latestSet) {
        return res.status(400).json({ message: "No measurements found for this garment. Add measurements first." });
      }

      // Unique order code
      const count = await Order.countDocuments();
      const orderCode = `ORD-${nanoid(6).toUpperCase()}`;

      const order = await Order.create({
        orderCode,
        trackingToken: nanoid(24), // random, unguessable
        customerId,
        measurementSetId: latestSet._id, // reference, not a copy
        garmentType,
        assignedTo: assignedTo || null,
        deliveryDate,
        price,
        advance: advance || 0,
      });

      res.status(201).json(order);
    } catch (err) { next(err); }
  }
);

// GET /api/orders  — owner sees all, staff sees only assignedTo=self
router.get("/", protect, async (req, res, next) => {
  try {
    const filter = req.user.role === "staff" ? { assignedTo: req.user.id } : {};
    const orders = await Order.find(filter)
      .populate("customerId", "name phone")
      .populate("assignedTo", "name")
      .populate("measurementSetId")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/stage  — moves to NEXT stage only
router.patch("/:id/stage", protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Staff can only touch their own orders
    if (req.user.role === "staff" && String(order.assignedTo) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not your order" });
    }

    const idx = STAGES.indexOf(order.stage);
    if (idx === -1 || idx === STAGES.length - 1) {
      return res.status(400).json({ message: "Order already delivered" });
    }
    order.stage = STAGES[idx + 1];
    await order.save();
    res.json(order);
  } catch (err) { next(err); }
});

export default router;