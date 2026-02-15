import express from "express";
import { getUserId } from "./utils.js";
import {
    validateCoupon
} from "../../controllers/admin/coupon.js";

const router = express.Router();

// Wrap validateCoupon to handle API-specific user ID extraction if needed
// The current validateCoupon uses req.session.user.id
// We'll add a helper to injectable user into session if it's missing but present in headers
const apiAuth = (req, res, next) => {
    const userId = getUserId(req);
    if (!userId) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    // Inject into session if controller expects it there
    if (!req.session) req.session = {};
    if (!req.session.user) req.session.user = { id: userId };
    next();
};

router.post("/validate", apiAuth, validateCoupon);

export default router;
