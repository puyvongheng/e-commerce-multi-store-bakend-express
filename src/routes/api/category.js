import express from "express";
import { Category } from "../../models/Category.js";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const { parentId, categoryId } = req.query;
        let categoriesToDisplay = [];
        let breadcrumbs = [];

        if (categoryId) {
            const currentCategory = await Category.findByPk(categoryId);

            // Build breadcrumbs
            let tempCat = currentCategory;
            while (tempCat) {
                breadcrumbs.unshift({ id: tempCat.id, name: tempCat.name });
                if (tempCat.parentId) {
                    tempCat = await Category.findByPk(tempCat.parentId);
                } else {
                    tempCat = null;
                }
            }

            // Fetch children
            const children = await Category.findAll({
                where: { parentId: categoryId },
                order: [['name', 'ASC']]
            });

            if (children.length > 0) {
                categoriesToDisplay = children;
            } else {
                // If leaf, show siblings
                if (currentCategory && currentCategory.parentId) {
                    categoriesToDisplay = await Category.findAll({
                        where: { parentId: currentCategory.parentId },
                        order: [['name', 'ASC']]
                    });
                } else {
                    // Root with no children
                    categoriesToDisplay = await Category.findAll({
                        where: { parentId: null },
                        order: [['name', 'ASC']]
                    });
                }
            }
        } else {
            // Standard parentId filtering or show roots
            const where = {};
            if (parentId !== undefined) {
                where.parentId = parentId === 'null' ? null : parentId;
            } else {
                where.parentId = null; // Default to roots
            }

            categoriesToDisplay = await Category.findAll({
                where,
                order: [['name', 'ASC']]
            });
        }

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) return imagePath;
            const baseUrl = process.env.APP_URL || '';
            return `${baseUrl}/uploads/categories/${imagePath}`;
        };

        const data = categoriesToDisplay.map(c => {
            const json = c.toJSON();
            return {
                ...json,
                image: getImageUrl(json.image)
            };
        });

        res.json({
            success: true,
            data,
            breadcrumbs
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
