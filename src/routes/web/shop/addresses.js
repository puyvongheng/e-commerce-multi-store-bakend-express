import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} from '../../../controllers/address.js';
const router = express.Router();
router.use(requireLogin);
router.get("/", getAddresses);
router.post("/add", addAddress);
router.post("/update/:id", updateAddress);
router.post("/delete/:id", deleteAddress);
router.post("/set-default/:id", setDefaultAddress);
export default router;