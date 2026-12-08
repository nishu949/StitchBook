import mongoose from "mongoose";

const measurementSetSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    garmentType: {
      type: String,
      enum: ["Blouse", "Kurta", "Shirt"],
      required: true,
    },
    // Map of field -> inches, e.g. { chest: 40, shoulder: 16 }
    values: { type: Map, of: Number, required: true },
  },
  { timestamps: true } // createdAt is used to find "latest"
);

export default mongoose.model("MeasurementSet", measurementSetSchema);