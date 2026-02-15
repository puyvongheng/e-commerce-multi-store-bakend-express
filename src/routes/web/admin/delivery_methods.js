import express from "express";
import {
    getDeliveryMethods,
    createDeliveryMethod,
    updateDeliveryMethod,
    deleteDeliveryMethod
} from "../../../controllers/admin/DeliveryMethodController.js";

const router = express.Router();

router.get("/", getDeliveryMethods);
router.post("/create", createDeliveryMethod);
router.post("/edit/:id", updateDeliveryMethod);
router.post("/delete/:id", deleteDeliveryMethod);

export default router;
