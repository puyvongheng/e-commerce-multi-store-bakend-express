import express from "express";
import { Favorite } from "../../models/Favorite.js";
import { Product } from "../../models/Product.js";
import { getUserId } from "./utils.js";

const router = express.Router();

// Get all favorites for a user
router.get("/", async (req, res) => {
    try {
        const userId = getUserId(req) || req.query.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const favoritesRaw = await Favorite.findAll({
            where: { userId },
            include: [Product]
        });

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
            const finalPath = cleanPath.startsWith('uploads/') ? cleanPath.substring(8) : cleanPath;
            return `${baseUrl}/uploads/${finalPath}`;
        };

        const favorites = favoritesRaw.map(f => {
            const favorite = f.toJSON();
            if (favorite.product) {
                favorite.product.image = getImageUrl(favorite.product.image);
            }
            return favorite;
        });

        res.json({ success: true, data: favorites });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Toggle favorite (Add/Remove)
router.post("/toggle", async (req, res) => {
    try {
        const userId = getUserId(req) || req.body.userId;
        const { productId } = req.body;

        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const existing = await Favorite.findOne({ where: { userId, productId } });
        if (existing) {
            await existing.destroy();
            return res.json({ success: true, message: "Removed from favorites", action: "removed" });
        } else {
            await Favorite.create({ userId, productId });
            return res.json({ success: true, message: "Added to favorites", action: "added" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
