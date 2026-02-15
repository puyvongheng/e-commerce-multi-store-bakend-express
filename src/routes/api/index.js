import express from "express";

// Import API/Data Modules
import couponRoutes from "./coupons.js";

const router = express.Router();

router.use("/coupons", couponRoutes);

export default router;
