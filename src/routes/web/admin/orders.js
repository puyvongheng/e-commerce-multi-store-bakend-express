import express from "express";
import {
    getAllOrders,
    getOrderDetails,
    updateOrderStatus,
    cancelOrder,
    getOrderStats
} from "../../../controllers/admin/order.js";

const router = express.Router();

// Admin routes
router.get("/", getAllOrders);
router.get("/stats", getOrderStats);
router.get("/:id", getOrderDetails);
router.post("/:id/status", updateOrderStatus);
router.post("/:id/cancel", cancelOrder);

export default router;
