import express from "express";
import { Product } from "../../../models/Product.js";
import { ProductVariant } from "../../../models/ProductVariant.js";
import { Order } from "../../../models/Order.js";
import { OrderItem } from "../../../models/OrderItem.js";
import { Store } from "../../../models/Store.js";
import TelegramService from "../../../services/telegram/TelegramService.js";

const router = express.Router();

/**
 * @route   POST /menu-order/place
 * @desc    Place an order from the digital menu (table ordering)
 * @access  Public
 */
router.post("/place", async (req, res) => {
    console.log('📬 Received Menu Order Request:', req.body);
    try {
        const { storeId, tableNumber, items } = req.body;
        const userId = req.session?.user?.id || null;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }


        let subtotal = 0;
        const validItems = [];

        for (const item of items) {
            const product = await Product.findByPk(item.id);
            if (!product) continue;

            let price = parseFloat(product.price);
            let productVariantId = item.productVariantId || null;

            if (productVariantId) {
                const variant = await ProductVariant.findByPk(productVariantId);
                if (variant && variant.price) {
                    price = parseFloat(variant.price);
                }
            } else if (item.variantType === 'json' && item.selectedOptions) {
                price = parseFloat(item.price);
            }


            subtotal += price * item.quantity;
            validItems.push({
                productId: product.id,
                productVariantId: productVariantId,
                quantity: item.quantity,
                price: price,
                subtotal: price * item.quantity,
                options: item.selectedOptions
            });
        }

        const tax = subtotal * 0.1;
        const total = subtotal + tax;

        const order = await Order.create({
            orderNumber: `Order-${storeId}-${tableNumber}-${Date.now()}`,
            subtotal,
            tax,
            shipping: 0,
            discount: 0,
            totalPrice: total,
            status: 'pending',
            paymentStatus: 'pending',
            shippingAddress: `Table ${tableNumber}, Store ${storeId}`,
            billingAddress: `Table ${tableNumber}`,
            notes: `Menu Order - Table ${tableNumber}.`,
            userId: userId,
            paymentMethod: 'pay_later',
            storeId: storeId
        });



        // 📢 SEND TELEGRAM NOTIFICATION
        try {
            const store = await Store.findByPk(storeId);
            if (store && store.telegramBotToken && store.telegramGroupId) {

                const tg = new TelegramService(store.telegramBotToken, store.telegramGroupId);

                let message = `<b>🆕 NEW TABLE ORDER</b>\n`;
                message += `━━━━━━━━━━━━━━━━━━\n`;
                message += `<b>🆔 Order:</b> <code>${order.orderNumber}</code>\n`;
                message += `<b> Store:</b> ${store.name}\n`;

                message += `<b> Table:</b> ${tableNumber}\n`;
                message += `<b>💰 Total:</b> <b>$${total.toFixed(2)}</b>\n`;
                message += `━━━━━━━━━━━━━━━━━━\n`;
                message += `<b> Items:</b>\n`;

                for (const item of items) {
                    message += `• ${item.name} (x${item.quantity})\n`;
                }

                const result = await tg.sendMessage(message);
                console.log(`📡 Telegram Send Result:`, result.ok ? 'SUCCESS' : 'FAILED');
            }
        } catch (tgErr) {
            console.error(`❌ Telegram Notification failed:`, tgErr.message);
        }

        // Create Order Items
        for (const item of validItems) {
            await OrderItem.create({
                orderId: order.id,
                productId: item.productId,
                productVariantId: item.productVariantId,
                quantity: item.quantity,
                price: item.price,
                subtotal: item.subtotal
            });
        }

        res.json({
            success: true,
            message: "Menu order placed successfully",
            orderNumber: order.orderNumber,
            orderId: order.id
        });

    } catch (error) {
        console.error("❌ Menu Order Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
