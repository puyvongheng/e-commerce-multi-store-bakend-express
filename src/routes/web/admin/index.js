import express from "express";
import { requireAdmin, requireSeller, requireRole } from "../../../middleware/auth.js";
import productRoutes from "./products.js";
import categoryRoutes from "./categories.js";
import orderRoutes from "./orders.js";
import couponRoutes from "./coupons.js";
// import settingRoutes from "./settings.js";
import inventoryRoutes from "./inventory.js";
import userRoutes from "./users.js";
import slideRoutes from "./slides.js";
import paymentRoutes from "./paymentsMethod.js";
import myStoreRoutes from "./mystore.js";
import deliveryMethodRoutes from "./delivery_methods.js";
import attributeRoutes from "./attributes.js";

const router = express.Router();

// Base administrative routes allow both Admins and Sellers
router.use("/products", requireRole(['admin', 'seller']), productRoutes);
router.use("/orders", requireRole(['admin', 'seller']), orderRoutes);
router.use("/inventory", requireRole(['admin', 'seller']), inventoryRoutes);
// System-level routes are strictly Admin only
router.use("/coupons", requireRole(['admin', 'seller']), couponRoutes);


router.use("/", requireRole(['admin', 'seller']), myStoreRoutes);

router.use("/categories", requireAdmin, categoryRoutes);
router.use("/users", requireAdmin, userRoutes);
router.use("/slides", requireAdmin, slideRoutes);
// router.use("/", settingRoutes); // Base settings (payments, inventory, stores)
router.use("/payments", requireAdmin, paymentRoutes);
router.use("/delivery-methods", requireAdmin, deliveryMethodRoutes);
router.use("/attributes", requireAdmin, attributeRoutes);

export default router;
