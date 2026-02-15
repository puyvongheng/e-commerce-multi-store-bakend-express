import express from "express";

// Import Web/UI Modules
import shopRoutes from "./shop.js";
import authRoutes from "./auth.js";
import menuRoutes from "./DigitalMenu/menu.js";
import userRoutes from "./shop/user.js";
import cartRoutes from "./shop/cart.js";
import favoritesRoutes from "./shop/favorites.js";
import adminRoutes from "./admin/index.js";
import menuOrderRoutes from "./DigitalMenu/menu_order.js";
import walletRoutes from "./shop/wallet.js";
import addressRoutes from "./shop/addresses.js";

const router = express.Router();

router.use("/addresses", addressRoutes);

// Public Routes
router.use("/", shopRoutes);
router.use("/", authRoutes);
router.use("/", menuRoutes);

// Customer Private Routes
router.use("/", userRoutes);
router.use("/cart", cartRoutes);
router.use("/favorites", favoritesRoutes);
router.use("/wallet", walletRoutes);

// Administrative Routes
router.use("/admin", adminRoutes);

// Menu Order Routes
router.use("/menu-order", menuOrderRoutes);

export default router;
