import express from "express";
import { Store } from "../../models/Store.js";

const router = express.Router();

/**
 * @route   GET /api/stores
 * @desc    Get all stores with minimal information for mobile apps
 * @access  Public
 */
router.get("/", async (req, res) => {
    try {
        const storesRaw = await Store.findAll({
            where: { isActive: true },
            attributes: ['id', 'name', 'logo', 'lat', 'lng', 'address', 'businessType', 'isVerified']
        });

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            return `${baseUrl}/uploads/stores/${imagePath}`;
        };

        const stores = storesRaw.map(s => {
            const store = s.toJSON();
            store.logo = getImageUrl(store.logo);
            return store;
        });

        res.json({
            success: true,
            data: stores
        });
    } catch (err) {
        console.error("Error fetching stores for API:", err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

/**
 * @route   GET /api/stores/:id
 * @desc    Get specific store details
 * @access  Public
 */
router.get("/:id", async (req, res) => {
    try {
        const storeRaw = await Store.findByPk(req.params.id, {
            attributes: ['id', 'name', 'description', 'logo', 'coverImage', 'address', 'lat', 'lng', 'businessType', 'isVerified']
        });

        if (!storeRaw) {
            return res.status(404).json({ success: false, message: "Store not found" });
        }

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            return `${baseUrl}/uploads/stores/${imagePath}`;
        };

        const store = storeRaw.toJSON();
        store.logo = getImageUrl(store.logo);
        store.coverImage = getImageUrl(store.coverImage);

        
        res.json({
            success: true,
            data: store
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
