import express from "express";
import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js";
import { Store } from "../../models/Store.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Op } from "sequelize";


import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";

import { VariantOption } from "../../models/VariantOption.js";

const router = express.Router();

// Flash Sale Products - where price < comparePrice
router.get("/flash-sale", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            let cleanPath = imagePath;
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
            if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);
            return `${baseUrl}/uploads/${cleanPath}`;
        };

        const { rows, count } = await Product.findAndCountAll({
            where: {
                status: 'active',
                comparePrice: { [Op.ne]: null }
            },
            include: [
                Category,
                {
                    model: ProductVariant,
                    include: [{ model: AttributeOption, include: [Attribute] }]
                },
                Store
            ],
            limit,
            offset,
            order: [['createdAt', 'DESC']]
        });

        // Filter products where price < comparePrice
        const flashSaleProducts = rows
            .map(p => {
                const data = p.toJSON();
                let finalPrice = data.price;
                let comparePrice = data.comparePrice ?? null;
                let finalqty = data.qty;

                if (data.productVariants && data.productVariants.length > 0) {
                    const variantPrices = data.productVariants
                        .map(v => v.price)
                        .filter(v => v !== null && v !== undefined);

                    if (variantPrices.length > 0) {
                        finalPrice = Math.min(...variantPrices);
                    }
                    const variantQtys = data.productVariants
                        .map(v => v.qty)
                        .filter(v => v !== null && v !== undefined);

                    if (variantQtys.length > 0) {
                        finalqty = Math.min(...variantQtys);
                    }
                }

                // Correct mapping for store logo
                if (data.store && data.store.logo) {
                    let logoPath = data.store.logo;
                    if (logoPath && !logoPath.startsWith('http')) {
                        const baseUrl = process.env.APP_URL || '';
                        if (logoPath.startsWith('/')) logoPath = logoPath.substring(1);
                        if (logoPath.startsWith('uploads/')) logoPath = logoPath.substring(8);
                        if (logoPath.startsWith('stores/')) logoPath = logoPath.substring(7);
                        data.store.logo = `${baseUrl}/uploads/stores/${logoPath}`;
                    }
                }

                return {
                    ...data,
                    price: finalPrice,
                    comparePrice: comparePrice,
                    qty: finalqty,
                    image: getImageUrl(data.image),
                    discountPercentage: comparePrice && comparePrice > 0
                        ? Math.round(((comparePrice - finalPrice) / comparePrice) * 100)
                        : 0
                };
            })
            .filter(product => product.comparePrice && product.price < product.comparePrice);

        res.json({
            success: true,
            data: flashSaleProducts,
            pagination: {
                page,
                limit,
                total: flashSaleProducts.length,
                totalPages: Math.ceil(flashSaleProducts.length / limit)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.get("/shop", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const categoryId = req.query.categoryId;

        const where = { status: 'active' };
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        if (categoryId) {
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
        if (req.query.storeId) where.storeId = req.query.storeId;

        let order = [['createdAt', 'DESC']];
        if (req.query.sortBy) {
            switch (req.query.sortBy) {
                case 'price_asc':
                    order = [['price', 'ASC']];
                    break;
                case 'price_desc':
                    order = [['price', 'DESC']];
                    break;
                case 'name_asc':
                    order = [['name', 'ASC']];
                    break;
            }
        }

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null; // Or default placeholder URL
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            // For API, always return full URL if APP_URL is defined, else relative
            const baseUrl = process.env.APP_URL || '';
            // If using standard uploads folder
            let cleanPath = imagePath;
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
            if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);

            return `${baseUrl}/uploads/${cleanPath}`;
        };

        const { rows, count } = await Product.findAndCountAll({
            where,
            include: [
                Category,
                {
                    model: ProductVariant,
                    include: [{ model: AttributeOption, include: [Attribute] }]
                },
                Store
            ],
            limit,
            offset,
            order
        });

        const products = rows.map(p => {
            const data = p.toJSON();
            let finalPrice = data.price;
            let comparePrice = data.comparePrice ?? null;
            let finalqty = data.qty;

            if (data.productVariants && data.productVariants.length > 0) {
                const variantPrices = data.productVariants
                    .map(v => v.price)
                    .filter(v => v !== null && v !== undefined);

                if (variantPrices.length > 0) {
                    finalPrice = Math.min(...variantPrices);
                }
                const variantQtys = data.productVariants
                    .map(v => v.qty)
                    .filter(v => v !== null && v !== undefined);

                if (variantQtys.length > 0) {
                    finalqty = Math.min(...variantQtys);
                }


            }


            // Correct mapping for store logo
            if (data.store && data.store.logo) {
                let logoPath = data.store.logo;
                if (logoPath && !logoPath.startsWith('http')) {
                    const baseUrl = process.env.APP_URL || '';
                    if (logoPath.startsWith('/')) logoPath = logoPath.substring(1);
                    if (logoPath.startsWith('uploads/')) logoPath = logoPath.substring(8); // assuming product images are in uploads root, but store images could be deep? 

                    if (logoPath.startsWith('stores/')) logoPath = logoPath.substring(7);
                    data.store.logo = `${baseUrl}/uploads/stores/${logoPath}`;
                }
            }


            return {
                ...data,
                price: finalPrice,          // 👈 price updated here
                comparePrice: comparePrice, // optional
                qty: finalqty,


                image: getImageUrl(data.image)
            };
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
        res.status(500).json({ success: false, error: err.message });
    }
});


router.get("/product/:id", async (req, res) => {
    try {


        const productRaw = await Product.findByPk(req.params.id, {
            include: [
                {
                    model: Category,
                    attributes: ['id', 'name'],
                },
                {
                    model: ProductVariant,
                    include: [
                        {
                            model: AttributeOption,
                            include: [Attribute],
                        },
                    ],
                },
                {
                    model: Store,
                    attributes: ['id', 'name', 'logo', 'lng', 'lat'],
                },
            ],
        });


        if (!productRaw) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        await productRaw.increment('views');

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) {
                return imagePath;
            }
            const baseUrl = process.env.APP_URL || '';
            let cleanPath = imagePath;
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
            if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);

            return `${baseUrl}/uploads/${cleanPath}`;
        };

        const product = productRaw.toJSON();
        product.image = getImageUrl(product.image);

        if (product.store && product.store.logo) {
            let logoPath = product.store.logo;
            if (logoPath && !logoPath.startsWith('http')) {
                const baseUrl = process.env.APP_URL || '';
                if (logoPath.startsWith('/')) logoPath = logoPath.substring(1);
                // Cleaning potential double prefixes if DB data is messy
                if (logoPath.startsWith('uploads/')) logoPath = logoPath.substring(8);
                if (logoPath.startsWith('stores/')) logoPath = logoPath.substring(7);

                product.store.logo = `${baseUrl}/uploads/stores/${logoPath}`;
            }
        }


        if (product.productVariants && product.productVariants.length > 0) {

            // ---- qty = sum of variant qty
            const variantQtys = product.productVariants
                .map(v => v.qty)
                .filter(q => q !== null && q !== undefined);

            product.qty = variantQtys.length > 0
                ? variantQtys.reduce((sum, q) => sum + q, 0)
                : product.qty;

            // ---- price = MIN variant price
            const variantPrices = product.productVariants
                .map(v => v.price)
                .filter(p => p !== null && p !== undefined);

            if (variantPrices.length > 0) {
                product.price = Math.min(...variantPrices);
            }

            // ---- comparePrice = MAX variant comparePrice
            const variantComparePrices = product.productVariants
                .map(v => v.comparePrice)
                .filter(p => p !== null && p !== undefined);

            product.comparePrice = variantComparePrices.length > 0
                ? Math.max(...variantComparePrices)
                : product.comparePrice;
        }


        res.json({ success: true, data: product });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;


