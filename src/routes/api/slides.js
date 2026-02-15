import express from "express";
import { Slide } from "../../models/Slide.js";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const slidesRaw = await Slide.findAll({
            where: { isActive: true },
            order: [['order', 'ASC'], ['createdAt', 'DESC']]
        });

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
            // Ensure no double uploads prefix if stored that way. 
            // Logic: Local slides stored in /uploads/slides/ in controller (Step 346).
            // But usually stored as filename only in DB if uploaded via multer.
            const finalPath = cleanPath.startsWith('uploads/') ? cleanPath.substring(8) : cleanPath;

            // If it already has slides/ prefix?
            const pathWithSlideDir = finalPath.startsWith('slides/') ? finalPath : `slides/${finalPath}`;

            return `${baseUrl}/uploads/${pathWithSlideDir}`;
        };

        const slides = slidesRaw.map(s => {
            const slide = s.toJSON();
            slide.image = getImageUrl(slide.image);
            return slide;
        });

        res.json({
            success: true,
            data: slides
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
