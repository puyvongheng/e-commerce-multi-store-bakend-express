import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js"; // Import ដើម្បី Join Table
import { Store } from "../../models/Store.js";
import { ProductVariant } from "../../models/ProductVariant.js";

import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { VariantOption } from "../../models/VariantOption.js";
import { StockLog } from "../../models/StockLog.js";
import { User } from "../../models/User.js";
import Connect from "../../config/database.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// ==========================================
// 1. MULTER CONFIG (កន្លែងកំណត់ការ Upload)
// ==========================================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // ឈ្មោះរូបភាព = ម៉ោងពេលបច្ចុប្បន្ន + extension (ex: 1736453.jpg)
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Filter ឱ្យទទួលតែរូបភាព
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Not an image! Please upload an image.'), false);
    }
};

export const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 5 } // កំណត់ទំហំអតិបរមា 5MB
});

// ==========================================
// 2. CONTROLLER FUNCTIONS
// ==========================================

// 1. បង្ហាញបញ្ជី Product (Index)
export const Products = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const offset = (page - 1) * limit;

        // Get authenticated user's ID
        const userId = req.session.user.id;

        const { count, rows: products } = await Product.findAndCountAll({
            distinct: true,
            include: [

                { model: Category, attributes: ['id', 'name'] },
                {
                    model: Store,
                    attributes: ['id', 'name'],
                    where: { userId: userId },
                    required: true
                },

                {
                    model: ProductVariant,
                    include: [
                        {
                            model: VariantOption,
                            as: 'variantOptions',
                            include: [
                                {
                                    model: AttributeOption,
                                    include: [Attribute]
                                }
                            ]
                        }
                    ]
                }
            ],
            order: [['id', 'DESC']],
            limit,
            offset
        });


        const categories = await Category.findAll();
        const stores = await Store.findAll({ where: { userId: userId } }); // Only show user's stores
        const attributes = await Attribute.findAll({
            include: [{ model: AttributeOption }]
        });
        res.render("admin/products/Index", {
            title: "Product List",
            products,
            categories,
            stores,
            attributes,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            csrfToken: req.csrfToken(),
        });
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
};



// 2. បង្កើត Product ថ្មី (Create)
export const CreateProduct = async (req, res) => {
    let transaction;
    try {
        transaction = await Connect.transaction();
        const { name, categoryId, price, qty, description, storeId, variants, comparePrice } = req.body;
        const image = req.file ? req.file.filename : null;


        const userId = req.session.user.id;
        const store = await Store.findOne({ where: { userId: userId } });
        if (!store) {
            if (transaction) await transaction.rollback();
            return res.status(404).json({ success: false, message: "Store not found" });
        }




        const product = await Product.create({
            name,
            categoryId,
            price: price ? parseFloat(price) : 0,
            qty: qty ? parseInt(qty) : 0,
            description,
            image,
            storeId: store.id,
            comparePrice
        }, { transaction });

        if (variants && variants !== "") {
            const parsedVariants = JSON.parse(variants);
            for (const v of parsedVariants) {
                const variant = await ProductVariant.create({
                    productId: product.id,
                    sku: v.sku,
                    price: v.price ? parseFloat(v.price) : (price ? parseFloat(price) : 0),
                    qty: v.qty ? parseInt(v.qty) : 0
                }, { transaction });

                if (v.optionIds && v.optionIds.length > 0) {
                    await VariantOption.bulkCreate(
                        v.optionIds.map(optId => ({
                            productVariantId: variant.id,
                            attributeOptionId: optId
                        })),
                        { transaction }
                    );
                }
            }
        }

        await transaction.commit();
        res.json({ success: true, message: "Product created successfully!", data: product });
    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error("CreateProduct Error:", err);
        res.status(500).json({ success: false, message: "Failed to create product: " + err.message });
    }
};

// 2.5. បង្ហាញ Product មួយ (Single/Show)
export const GetProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.session.user.id;

        const product = await Product.findByPk(id, {
            include: [
                { model: Category },
                { model: Store },
                {
                    model: ProductVariant,
                    include: [
                        {
                            model: VariantOption,
                            as: 'variantOptions',
                            include: [
                                {
                                    model: AttributeOption,
                                    include: [Attribute]
                                }
                            ]
                        }
                    ]
                },
                {
                    model: StockLog,
                    include: [{ model: User, attributes: ['id', 'name', 'role'] }]
                }
            ],
            order: [
                [StockLog, 'id', 'DESC']
            ]
        });

        if (!product) {
            return res.status(404).send("Product not found");
        }

        const categories = await Category.findAll();
        const stores = await Store.findAll({ where: { userId: userId } });
        const attributes = await Attribute.findAll({
            include: [{ model: AttributeOption }]
        });


        res.render("admin/products/show", {
            title: product.name,
            product,
            categories,
            stores,
            attributes,
            csrfToken: req.csrfToken()
        });

    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
};

// 3. កែប្រែ Product (Edit)
export const EditProduct = async (req, res) => {
    let transaction;
    try {
        transaction = await Connect.transaction();
        const { id } = req.params;
        const { name, categoryId, price, qty, description, storeId, variants, comparePrice } = req.body;

        const product = await Product.findByPk(id);
        if (!product) {
            if (transaction) await transaction.rollback();
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        let image = product.image;
        if (req.file) {
            image = req.file.filename;
            if (product.image) {
                const oldPath = path.join('./public/uploads', product.image);
                try {
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                } catch (e) {
                    console.warn("Could not delete old image:", e);
                }
            }
        }

        await product.update({
            name: name || product.name,
            categoryId: categoryId || product.categoryId,
            price: price ? parseFloat(price) : product.price,
            qty: qty ? parseInt(qty) : product.qty,
            description: description || product.description,
            comparePrice: comparePrice ? parseFloat(comparePrice) : product.comparePrice,
            image,
            storeId: storeId && storeId !== "" ? parseInt(storeId) : (storeId === "" ? null : product.storeId)
        }, { transaction });


        if (variants && variants !== "") {
            const parsedVariants = JSON.parse(variants);

            // 1. Remove existing variants (Options will CASCADE if set in init-models)
            // Note: If CASCADE is not working, we'd need to manual delete
            await ProductVariant.destroy({ where: { productId: id }, transaction });

            // 2. Create new variants
            for (const v of parsedVariants) {
                const variant = await ProductVariant.create({
                    productId: product.id,
                    sku: v.sku,
                    price: v.price ? parseFloat(v.price) : (price ? parseFloat(price) : product.price),
                    qty: v.qty ? parseInt(v.qty) : 0
                }, { transaction });

                if (v.optionIds && v.optionIds.length > 0) {
                    await VariantOption.bulkCreate(
                        v.optionIds.map(optId => ({
                            productVariantId: variant.id,
                            attributeOptionId: optId
                        })),
                        { transaction }
                    );
                }
            }
        }

        await transaction.commit();
        res.json({ success: true, message: "Product updated successfully!" });
    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error("EditProduct Error:", err);
        res.status(500).json({ success: false, message: "Failed to update product: " + err.message });
    }
};

// --- Delete Product ---
export const DeleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // លុបរូបភាពចេញពី Folder មុននឹងលុប Data
        if (product.image) {
            const imagePath = path.join('./public/uploads', product.image);
            // ប្រើ try-catch ពេលលុបរូប ដើម្បីកុំឱ្យ Error បើរូបអត់មាន
            try {
                if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
            } catch (e) {
                console.warn("Could not delete image file:", e);
            }
        }

        await Product.destroy({ where: { id } });

        res.json({
            success: true,
            message: "Product deleted successfully!"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to delete product",
            error: err.message
        });
    }
};




// --- AI Format Description ---
export const AIFormatDescription = async (req, res) => {
    try {
        const { text } = req.body;
        const apiKey = "AIzaSyD_gFlxcQIYj6WkY3spGg_EpOSPPdoD1eQ";
        const model = "gemini-1.5-flash"; // or gemini-2.5-flash

        if (!text) {
            return res.status(400).json({ success: false, message: "Text is required" });
        }


        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            role: "user",
                            parts: [
                                {
                                    text:
                                        `
អ្នកគឺជាអ្នកជំនាញផ្នែក Product Marketing កម្រិតវិជ្ជាជីវៈ។
សូមរៀបចំ និងកែសម្រួលការពិពណ៌នាផលិតផលខាងក្រោម
ឲ្យមានរូបរាងទំនើប មានអារម្មណ៍ថ្នាក់ខ្ពស់ (Premium) និងទាក់ទាញចិត្ត។
ប្រើ Emoji ដែលសមស្រប។
សូមរក្សាភាសាដើម (ខ្មែរ ឬ អង់គ្លេស)។
សូមត្រឡប់មកវិញតែអត្ថបទដែលបានរៀបចំរួចប៉ុណ្ណោះ មិនបន្ថែមអ្វីផ្សេងទៀត។

                                    ${text}`
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (data.error) {
            console.error("Gemini API Error:", data.error);
            return res.status(500).json({
                success: false,
                message: data.error.message
            });
        }

        const formattedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!formattedText) {
            return res.status(500).json({
                success: false,
                message: "AI returned empty response"
            });
        }

        res.json({ success: true, description: formattedText.trim() });

    } catch (err) {
        console.error("AI Format Controller Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};
