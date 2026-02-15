import { getPaymentSettings, togglePaymentStatus, updatePaymentMethod } from "../../../controllers/admin/PaymentController.js";
import express from "express";

const router = express.Router();

router.get("/", getPaymentSettings);
router.post("/:id/toggle", togglePaymentStatus);
router.post("/:id/update", updatePaymentMethod);


export default router;