import express from "express";
import { body, validationResult } from "express-validator";
import Customer from "../models/Customer.js";
import MeasurementSet from "../models/MeasurementSet.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, allowRoles("owner")); // all customer routes owner-only

// GET /api/customers?q=nameOrPhone
router.get("/", async (req, res, next) => {
  try {
    const q = req.query.q || "";
    const regex = new RegExp(q, "i"); 
    const customers = await Customer.find({
      $or: [{ name: regex }, { phone: regex }],
    }).limit(50);
    res.json(customers);
  } catch (err) { next(err); }
});

// POST /api/customers
router.post(
  "/",
  [body("name").trim().notEmpty(), body("phone").trim().notEmpty()],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const customer = await Customer.create(req.body);
      res.status(201).json(customer);
    } catch (err) {
      if (err.code === 11000) return res.status(400).json({ message: "Phone already exists" });
      next(err);
    }
  }
);

// GET /api/customers/:id/measurements?garment=Blouse&latest=true
// returns latest set OR full history
router.get("/:id/measurements", async (req, res, next) => {
  try {
    const { garment, latest } = req.query;
    const filter = { customerId: req.params.id };
    if (garment) filter.garmentType = garment;

    if (latest === "true") {
      const set = await MeasurementSet.findOne(filter).sort({ createdAt: -1 });
      return res.json(set); 
    }
    const sets = await MeasurementSet.find(filter).sort({ createdAt: -1 });
    res.json(sets);
  } catch (err) { next(err); }
});

// post /api/customers/:id/measurements  
router.post(
  "/:id/measurements",
  [
    body("garmentType").isIn(["Blouse", "Kurta", "Shirt"]),
    body("values").isObject({ strict: true }),
    body("values").custom((values) =>
      Object.keys(values).length > 0 &&
      Object.values(values).every((value) => value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0)
    ).withMessage("Measurements must contain non-negative numbers"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const set = await MeasurementSet.create({
        customerId: req.params.id,
        garmentType: req.body.garmentType,
        values: req.body.values, // example { chest: 40, waist: 34 }
      });
      res.status(201).json(set);
    } catch (err) { next(err); }
  }
);

export default router;