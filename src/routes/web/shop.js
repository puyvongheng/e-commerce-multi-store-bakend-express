import express from "express";
import { Dashboard } from '../../controllers/admin/dashboard.js';
import { requireLogin, requireSeller, requireRole } from "../../middleware/auth.js";
import {
    getShopFeed,
    getProductDetail
} from '../../controllers/shop/ProductController.js';
import { getStoreProfile } from '../../controllers/shop/StoreController.js';

const router = express.Router();


router.get("/", getShopFeed);
router.get("/dashboard", requireRole(['seller', 'admin']), Dashboard);
router.get("/shop", (req, res) => res.redirect("/")); // Redirect legacy /shop to /
router.get("/shop/product/:id", getProductDetail);
router.get("/shop/store/:id", getStoreProfile);

export default router;
