import express from "express";
import { Order } from "../../models/Order.js";
import { Store } from "../../models/Store.js";
import { getUserId } from "./utils.js";
import { OrderItem } from "../../models/OrderItem.js";
import { Product } from "../../models/Product.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { VariantOption } from "../../models/VariantOption.js";

import { checkout, getCheckoutApi } from '../../controllers/shop/CheckoutController.js';

const router = express.Router();

router.get("/checkout", getCheckoutApi);
router.post("/checkout", checkout);

router.get("/orders", async (req, res) => {
    try {
        const userId = getUserId(req) || req.query.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const ordersRaw = await Order.findAll({
            attributes: ['id', 'orderNumber', 'totalPrice', 'paymentStatus', 'status', 'trackingNumber', 'createdAt'],
            limit: 10,
            where: { userId },
            include: [
                { model: Store, attributes: ['id', 'name', 'logo'] },
                {
                    model: OrderItem,
                    include: [
                        { model: Product, attributes: ['id', 'name', 'image'] },
                        {
                            model: ProductVariant,
                            attributes: ['id', 'sku', 'price', 'qty'],
                            as: 'productVariant',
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
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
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


        const orders = ordersRaw.map(o => {
            const order = o.toJSON();
            if (order.orderItems) {
                order.orderItems = order.orderItems.map(item => {
                    if (item.product) {
                        item.product.image = getImageUrl(item.product.image);
                    }
                    return item;
                });
            }
            return order;
        });



        res.json({ success: true, data: orders });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});









export default router;
