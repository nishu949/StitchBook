import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true },   // e.g. ORD-1001
    trackingToken: { type: String, required: true, unique: true }, // nanoid
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    measurementSetId: { type: mongoose.Schema.Types.ObjectId, ref: "MeasurementSet", required: true },
    garmentType: { type: String, enum: ["Blouse", "Kurta", "Shirt"], required: true },
    stage: {
      type: String,
      enum: ["Received", "Cutting", "Stitching", "Ready", "Delivered"],
      default: "Received",
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    deliveryDate: { type: Date, required: true },
    price: { type: Number, required: true },
    advance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);