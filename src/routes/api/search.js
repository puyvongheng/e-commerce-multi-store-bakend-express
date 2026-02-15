import express from "express";
import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js";
import { Store } from "../../models/Store.js";
import { Op } from "sequelize";

const router = express.Router();

/**
 * @route GET /api/search
 * @desc Advanced product search with filters
 */
router.get("/", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const {
            q, // Search query
            categoryId,
            minPrice,
            maxPrice,
            sort, // price_asc, price_desc, new
        } = req.query;

        const where = { status: 'active' };

        // 1. Text Search
        if (q) {
            where[Op.or] = [
                { name: { [Op.like]: `%${q}%` } },
                { description: { [Op.like]: `%${q}%` } }
            ];
        }

        // 2. Filters
        if (categoryId) {
            where.categoryId = categoryId;
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
            if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
        }

        // 3. Sorting
        let order = [['createdAt', 'DESC']]; // Default: Newest
        if (sort) {
            switch (sort) {
                case 'price_asc': order = [['price', 'ASC']]; break;
                case 'price_desc': order = [['price', 'DESC']]; break;
                case 'oldest': order = [['createdAt', 'ASC']]; break;
                case 'name_asc': order = [['name', 'ASC']]; break;
            }
        }

        // 4. Query
        const { rows: products, count } = await Product.findAndCountAll({
            where,
            include: [
                {
                    model: Category,
                    attributes: ['id', 'name']
                },
                {
                    model: Store,
                    attributes: ['id', 'name', 'logo']
                }
            ],
            limit,
            offset,
            order
        });

        res.json({
            success: true,
            data: products,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit)
            }
        });

    } catch (err) {
        console.error("Search Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

/**
 * @route GET /api/search/filters
 * @desc Get available filters (categories, max price) for the filter UI
 */
router.get("/filters", async (req, res) => {
    try {
        // Get all categories (flattened or tree, here we just get all for simplicity or only roots)
        // Let's get root categories for now
        const categories = await Category.findAll({
            attributes: ['id', 'name', 'image'],
            // where: { parentId: null } // Optional: strict to root categories
            order: [['name', 'ASC']]
        });

        // Get max price for range slider
        const maxPriceProduct = await Product.max('price', { where: { status: 'active' } });
        const maxPrice = maxPriceProduct || 5000;

        res.json({
            success: true,
            filters: {
                categories,
                priceRange: {
                    min: 0,
                    max: maxPrice
                },
                sortOptions: [
                    { value: 'new', label: 'Newest Arrivals' },
                    { value: 'price_asc', label: 'Price: Low to High' },
                    { value: 'price_desc', label: 'Price: High to Low' },
                    { value: 'name_asc', label: 'Name: A-Z' },
                ]
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
