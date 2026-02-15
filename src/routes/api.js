import express from "express";
import authRoutes from "./api/auth.js";
import productRoutes from "./api/product.js";
import categoryRoutes from "./api/category.js";
import cartRoutes from "./api/cart.js";
import orderRoutes from "./api/order.js";
import paymentRoutes from "./api/payment.js";
import addressRoutes from "./api/address.js";
import favoriteRoutes from "./api/favorite.js";
import storeRoutes from "./api/store.js";
import searchRoutes from "./api/search.js";
import slideRoutes from "./api/slides.js";
import couponRoutes from "./api/coupons.js";
import gameRoutes from "./api/game.js";

import { User } from "../models/User.js";
import { requireLogin } from "../middleware/auth.js";

const router = express.Router();

// User Profile: /api/me
router.get("/me", requireLogin, async (req, res) => {
    try {
        const user = await User.findByPk(req.session.user.id, {
            attributes: ['id', 'name', 'email', 'role', 'coins', 'avatar']
        });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, user: user });
    } catch (err) {
        console.error("Profile API Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Coupons: /api/coupons
router.use("/coupons", couponRoutes);

// Auth: /api/auth/login, /api/auth/register
router.use("/auth", authRoutes);

// Stores: /api/stores

router.use("/stores", storeRoutes);

// Slides: /api/slides
router.use("/slides", slideRoutes);




// Categories: /api/categories
router.use("/categories", categoryRoutes);

// Cart: /api/cart, /api/cart/add, /api/cart/remove
router.use("/cart", cartRoutes);

// Address: /api/address
router.use("/address", addressRoutes);

// Favorite: /api/favorite
router.use("/favorite", favoriteRoutes);

// Payment: /api/payment/khqr/generate, /api/payment/khqr/status/:md5
router.use("/payment", paymentRoutes);



// Global Shop/Orders: /api/shop, /api/product/:id, /api/checkout, /api/orders
router.use("/", productRoutes);
router.use("/", orderRoutes);

// Search: /api/search
router.use("/search", searchRoutes);

// Games: /api/games
router.use("/games", gameRoutes);

// Catch-all for API 404s
router.use("*", (req, res) => {
    console.warn(`⚠️ Unmatched API Request: ${req.method} ${req.originalUrl}`);
    res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

export default router;
