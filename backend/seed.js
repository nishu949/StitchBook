import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { nanoid } from "nanoid";
import User from "./models/User.js";
import Customer from "./models/Customer.js";
import MeasurementSet from "./models/MeasurementSet.js";
import Order from "./models/Order.js";
import dns from "dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Create demo accounts only when they do not already exist.
    const demoPassword = await bcrypt.hash("Demo@123", 10);
    const owner = await User.findOneAndUpdate(
      { email: "owner@demo.com" },
      { $setOnInsert: { name: "Owner", email: "owner@demo.com", password: demoPassword, role: "owner" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const staff = await User.findOneAndUpdate(
      { email: "staff@demo.com" },
      { $setOnInsert: { name: "Staff One", email: "staff@demo.com", password: demoPassword, role: "staff" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Reuse existing sample customers and measurements instead of clearing collections.
    const c1 = await Customer.findOneAndUpdate(
      { phone: "9876543210" },
      { $setOnInsert: { name: "Asha Rao", phone: "9876543210" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const c2 = await Customer.findOneAndUpdate(
      { phone: "9123456780" },
      { $setOnInsert: { name: "Vikram Shah", phone: "9123456780" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const m1 = await MeasurementSet.findOneAndUpdate(
      { customerId: c1._id, garmentType: "Blouse" },
      { $setOnInsert: { customerId: c1._id, garmentType: "Blouse", values: { chest: 36, waist: 30, shoulder: 14 } } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const m2 = await MeasurementSet.findOneAndUpdate(
      { customerId: c2._id, garmentType: "Kurta" },
      { $setOnInsert: { customerId: c2._id, garmentType: "Kurta", values: { chest: 42, length: 40, sleeve: 24 } } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const stages = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];
    for (let i = 0; i < stages.length; i++) {
      const orderCode = `ORD-${1001 + i}`;
      await Order.findOneAndUpdate(
        { orderCode },
        {
          $setOnInsert: {
            orderCode,
            trackingToken: nanoid(24),
            customerId: i % 2 ? c2._id : c1._id,
            measurementSetId: i % 2 ? m2._id : m1._id,
            garmentType: i % 2 ? "Kurta" : "Blouse",
            stage: stages[i],
            assignedTo: staff._id,
            deliveryDate: new Date(Date.now() + (i + 1) * 86400000),
            price: 1200 + i * 100,
            advance: 500,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    console.log(`Seed data ready. Logins: ${owner.email} / ${staff.email} / Demo@123`);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
