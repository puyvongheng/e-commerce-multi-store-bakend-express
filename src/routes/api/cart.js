import express from "express";
import { Product } from "../../models/Product.js";
import { Store } from "../../models/Store.js";
import { Cart, CartItem } from "../../models/Cart.js";

import { getUserId } from "./utils.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { VariantOption } from "../../models/VariantOption.js";


const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const userId = getUserId(req) || req.query.userId;
        if (!userId) return res.status(401).json({ success: false, message: "User ID required" });

        const cartRaw = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                include: [{
                    model: Product,
                    attributes: ['id', 'name', 'image', 'price'],
                    include: [
                        { model: Store, attributes: ['id', 'name', 'logo'] }
                    ]
                },
                {
                    model: ProductVariant,
                    as: 'productVariant',
                    attributes: ['id', 'sku', 'price', 'qty'],
                    include: [
                        {
                            model: VariantOption,
                            as: 'variantOptions',
                            include: [
                                {
                                    model: AttributeOption,
                                    include: [
                                        { model: Attribute, attributes: ['id', 'name'] }
                                    ]
                                }
                            ]
                        }
                    ]
                }]
            }
        });

        if (!cartRaw) {
            return res.json({ success: true, data: { items: [] } });
        }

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

        const cart = cartRaw.toJSON();
        if (cart.cartItems) {
            cart.items = cart.cartItems.map(item => {
                if (item.product) {
                    item.product.image = getImageUrl(item.product.image);
                }
                return item;
            });
            delete cart.cartItems; // Optional: cleanup original key if you prefer 'items' or keep both
        } else {
            cart.items = [];
        }

        res.json({ success: true, data: cart });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});



router.post("/add", async (req, res) => {
    try {
        const userId = getUserId(req) || req.body.userId;
        const { productId, quantity = 1, variantId } = req.body;

        if (!userId) return res.status(401).json({ success: false, message: "User ID required" });

        let cart = await Cart.findOne({ where: { userId } });
        if (!cart) {
            cart = await Cart.create({ userId });
        }

        const existingItem = await CartItem.findOne({
            where: {
                cartId: cart.id,
                productId,
                productVariantId: variantId || null
            }
        });

        
        if (existingItem) {
            const newQuantity = existingItem.quantity + parseInt(quantity);
            if (newQuantity <= 0) {
                await existingItem.destroy();
                return res.json({ success: true, message: "Item removed from cart" });
            } else {
                existingItem.quantity = newQuantity;
                await existingItem.save();
            }
        } else {
            // check if prodcut or variant is out of stock  
            if (variantId) {
                const variant = await ProductVariant.findByPk(variantId);
                if (!variant) return res.status(404).json({ success: false, message: "Variant not found" });
                if (variant.qty <= 0) return res.status(400).json({ success: false, message: "Variant out of stock" });
            } else {
                const product = await Product.findByPk(productId);
                if (!product) return res.status(404).json({ success: false, message: "Product not found" });
                if (product.qty <= 0) return res.status(400).json({ success: false, message: "Product out of stock" });
            }

    


            if (parseInt(quantity) > 0) {
                await CartItem.create({
                    cartId: cart.id,
                    productId,
                    quantity,
                    productVariantId: variantId || null
                });
            }
        }

        res.json({ success: true, message: "Cart updated" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});


router.post("/remove", async (req, res) => {
    try {
        const userId = getUserId(req) || req.body.userId;
        const { productId, variantId } = req.body;

        if (!userId) return res.status(401).json({ success: false, message: "User ID required" });

        const cart = await Cart.findOne({ where: { userId } });
        if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

        await CartItem.destroy({
            where: {
                cartId: cart.id,
                productId,
                productVariantId: variantId || null
            }
        });

        res.json({ success: true, message: "Item removed" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
