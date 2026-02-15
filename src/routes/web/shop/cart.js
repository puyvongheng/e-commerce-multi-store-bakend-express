import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem
} from '../../../controllers/shop/CartController.js';
import { getCheckout } from '../../../controllers/shop/CheckoutController.js';

const router = express.Router();

// Apply requireLogin to all cart routes
router.use(requireLogin);

router.get("/", getCart);
router.get("/checkout", getCheckout);
router.post("/add", addToCart);
router.post("/update/:id", updateCartItem);
router.post("/remove/:id", removeCartItem);

export default router;
