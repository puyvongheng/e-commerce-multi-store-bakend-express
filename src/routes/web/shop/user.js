import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import { getMyOrders } from '../../../controllers/shop/OrderController.js';
import { checkout } from '../../../controllers/shop/CheckoutController.js';
import { getProfile } from '../../../controllers/user_profile.js';
import {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} from '../../../controllers/address.js';
import {
    generateTopUpQR,
    checkTopUpStatus
} from '../../../controllers/user_wallet.js';

const router = express.Router();

router.use(requireLogin);

// Checkout & Orders
router.post("/checkout", checkout);
router.get("/orders", getMyOrders);

// Profile
router.get("/profile", getProfile);

// Wallet
// router.post("/wallet/topup/generate", generateTopUpQR);
// router.get("/wallet/topup/status/:md5", checkTopUpStatus);

// Address Management
// router.get("/addresses", getAddresses);
// router.post("/addresses/add", addAddress);
// router.post("/addresses/update/:id", updateAddress);
// router.post("/addresses/delete/:id", deleteAddress);
// router.post("/addresses/set-default/:id", setDefaultAddress);

export default router;
