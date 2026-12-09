import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// GET /api/track/:token  — PUBLIC, no auth
router.get("/:token", async (req, res, next) => {
  try {
    // 1. Find the order and populate the measurements
    const order = await Order.findOne({ trackingToken: req.params.token })
      .populate("measurementSetId", "values garmentType");

    if (!order) return res.status(404).json({ message: "Order not found" });

    // 2. Explicit whitelist — we add measurementSetId but KEEP customer and price hidden
    res.json({
      orderCode: order.orderCode,
      garmentType: order.garmentType,
      stage: order.stage,
      createdAt: order.createdAt,
      deliveryDate: order.deliveryDate,
      updatedAt: order.updatedAt,
      measurementSetId: order.measurementSetId, // <--- ADDED THIS
    });
  } catch (err) { next(err); }
});

export default router;