import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// GET /api/track/:token  — PUBLIC, no auth
// Returns ONLY: orderCode, garment, stage, dates
router.get("/:token", async (req, res, next) => {
  try {
    const order = await Order.findOne({ trackingToken: req.params.token });
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Explicit whitelist — never send customer/price
    res.json({
      orderCode: order.orderCode,
      garmentType: order.garmentType,
      stage: order.stage,
      createdAt: order.createdAt,
      deliveryDate: order.deliveryDate,
      updatedAt: order.updatedAt,
    });
  } catch (err) { next(err); }
});

export default router;