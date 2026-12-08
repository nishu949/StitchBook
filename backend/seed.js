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
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Customer.deleteMany(), MeasurementSet.deleteMany(), Order.deleteMany()]);

  const hashed = await bcrypt.hash("Demo@123", 10);
  const owner = await User.create({ name: "Owner", email: "owner@demo.com", password: hashed, role: "owner" });
  const staff = await User.create({ name: "Staff One", email: "staff@demo.com", password: hashed, role: "staff" });

  const c1 = await Customer.create({ name: "Asha Rao", phone: "9876543210" });
  const c2 = await Customer.create({ name: "Vikram Shah", phone: "9123456780" });

  const m1 = await MeasurementSet.create({ customerId: c1._id, garmentType: "Blouse", values: { chest: 36, waist: 30, shoulder: 14 } });
  const m2 = await MeasurementSet.create({ customerId: c2._id, garmentType: "Kurta", values: { chest: 42, length: 40, sleeve: 24 } });

  const stages = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];
  for (let i = 0; i < stages.length; i++) {
    await Order.create({
      orderCode: `ORD-${1001 + i}`,
      trackingToken: nanoid(24),
      customerId: i % 2 ? c2._id : c1._id,
      measurementSetId: i % 2 ? m2._id : m1._id,
      garmentType: i % 2 ? "Kurta" : "Blouse",
      stage: stages[i],
      assignedTo: staff._id,
      deliveryDate: new Date(Date.now() + (i + 1) * 86400000),
      price: 1200 + i * 100,
      advance: 500,
    });
  }
  console.log("Seeded. Logins: owner@demo.com / staff@demo.com / Demo@123");
  await mongoose.disconnect();
};
run();