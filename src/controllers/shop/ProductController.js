import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js";
import { Store } from "../../models/Store.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { Slide } from "../../models/Slide.js";
import { Op } from "sequelize";

export const getShopFeed = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const categoryId = req.query.category;
        const minPrice = req.query.minPrice;
        const maxPrice = req.query.maxPrice;
        const sortBy = req.query.sortBy || 'newest';
        const isFeatured = req.query.isFeatured === 'true';

        // 1. Determine which categories to show in bubbles
        let categoriesToDisplay = [];
        let breadcrumbs = [];
        let currentCategory = null;

        if (categoryId) {
            currentCategory = await Category.findByPk(categoryId, {
                include: [{ model: Category, as: 'parent' }]
            });

            // Build breadcrumbs
            let tempCat = currentCategory;
            while (tempCat) {
                breadcrumbs.unshift(tempCat);
                if (tempCat.parentId) {
                    tempCat = await Category.findByPk(tempCat.parentId);
                } else {
                    tempCat = null;
                }
            }

            // Fetch children of this category
            const children = await Category.findAll({
                where: { parentId: categoryId }
            });

            if (children.length > 0) {
                categoriesToDisplay = children;
            } else {
                // If it's a leaf category, show siblings (children of its parent)
                if (currentCategory && currentCategory.parentId) {
                    categoriesToDisplay = await Category.findAll({
                        where: { parentId: currentCategory.parentId }
                    });
                } else {
                    // It's a root category with no children, show root categories
                    categoriesToDisplay = await Category.findAll({
                        where: { parentId: null }
                    });
                }
            }
        } else {
            // No category selected, show root categories
            categoriesToDisplay = await Category.findAll({
                where: { parentId: null }
            });
        }

        // 2. Filter products (If category selected, include products from its descendants too)
        const where = { status: 'active' };
        if (isFeatured) where.featured = true;
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        if (categoryId) {
            // Standard approach: Get all descendant IDs
            const getAllDescendantIds = async (id) => {
                let ids = [parseInt(id)];
                const subs = await Category.findAll({ where: { parentId: id }, attributes: ['id'] });
                for (const sub of subs) {
                    const subIds = await getAllDescendantIds(sub.id);
                    ids = ids.concat(subIds);
                }
                return ids;
            };
            const categoryIds = await getAllDescendantIds(categoryId);
            where.categoryId = { [Op.in]: categoryIds };
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
            if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
        }

        const orderBy = {
            'newest': [['createdAt', 'DESC']],
            'price-low': [['price', 'ASC']],
            'price-high': [['price', 'DESC']],
            'name': [['name', 'ASC']]
        };

        const getImageUrl = (imagePath) => {
            if (!imagePath) return '/placeholder.png';
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) return imagePath;
            let cleanPath = imagePath;
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
            if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);
            return `/uploads/${cleanPath}`;
        };

        const { rows, count } = await Product.findAndCountAll({
            where,
            include: [Category, Store],
            order: orderBy[sortBy] || orderBy['newest'],
            limit,
            offset
        });

        const products = rows.map(product => {
            const data = product.toJSON();
            return { ...data, imageUrl: getImageUrl(data.image) };
        });

        // 3. Process categories for display (formatting image URLs)
        const processedCategories = categoriesToDisplay.map(c => {
            const data = c.toJSON();
            let img = data.image;
            if (img && !img.startsWith('http') && !img.startsWith('https')) {
                if (!img.startsWith('/')) img = `/uploads/categories/${img}`;
            }
            return { ...data, imageUrl: img || null };
        });

        // Fetch Slides
        const slidesRaw = await Slide.findAll({
            where: { isActive: true },
            order: [['order', 'ASC'], ['createdAt', 'DESC']]
        });

        const slides = slidesRaw.map(s => {
            const data = s.toJSON();
            let img = data.image;
            if (img && !img.startsWith('http') && !img.startsWith('https') && !img.startsWith('/')) {
                img = `/uploads/slides/${img}`;
            }
            return { ...data, imageUrl: img };
        });

        res.render("shop/home/Feed", {
            layout: "layouts/shopping",
            title: "Shop",
            products,
            categories: processedCategories,
            breadcrumbs,
            slides,
            currentPath: '/shop',
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            search,
            categoryId,
            minPrice,
            maxPrice,
            sortBy,
        });
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
};

// Product Detail with Reviews
export const getProductDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const productRaw = await Product.findByPk(id, {
            include: [
                Category,
                Store,
                {
                    model: ProductVariant,
                    include: [{
                        model: AttributeOption,
                        include: [Attribute]
                    }]
                }
            ]
        });

        if (!productRaw) return res.redirect("/shop");

        await productRaw.increment('views');

        // Helper (same as above - ideally move to utils)
        const getImageUrl = (imagePath) => {
            if (!imagePath) return '/placeholder.png';
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            let cleanPath = imagePath;
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
            if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);
            return `/uploads/${cleanPath}`;
        };

        const product = productRaw.toJSON();
        product.imageUrl = getImageUrl(product.image);
        product.storeId = productRaw.storeId; // Ensure IDs are kept if toJSON loses them (Sequelize toJSON keeps them usually)
        // Also need to preserve variants which are nested
        product.productVariants = productRaw.productVariants;
        // JSON.stringify/parse behavior of toJSON might be tricky with nested instances vs POJO. 
        // Safer to just attach imageUrl to the instance if possible, or use the POJO completely.
        // Let's use the POJO but ensure associations are there. toJSON() includes included models.

        const relatedProductsRaw = await Product.findAll({
            where: {
                categoryId: product.categoryId,
                id: { [Op.ne]: id },
                status: 'active'
            },
            limit: 4,
            include: [Category]
        });

        const relatedProducts = relatedProductsRaw.map(p => {
            const data = p.toJSON();
            return {
                ...data,
                imageUrl: getImageUrl(data.image)
            };
        });

        res.render("shop/detail", {
            layout: "layouts/shopping",
            title: product.name,
            product,
            relatedProducts,
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};
