import express from "express";
import {
    getAllCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    validateCoupon
} from "../../../controllers/admin/coupon.js";
import { requireAdmin, requireLogin } from "../../../middleware/auth.js";

const router = express.Router();

// Admin routes
router.get("/", getAllCoupons);
router.post("/create", createCoupon);
router.post("/:id/update", updateCoupon);
router.post("/:id/delete", deleteCoupon);

// Public/Customer routes
router.post("/validate", requireLogin, validateCoupon);

export default router;
