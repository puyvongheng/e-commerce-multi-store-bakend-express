import { Order } from "../../models/Order.js";
import { OrderItem } from "../../models/OrderItem.js";
import { Product } from "../../models/Product.js";
import { User } from "../../models/User.js";
import { Coupon } from "../../models/Coupon.js";
import { Payment } from "../../models/Payment.js";
import { Store } from "../../models/Store.js";
import { ProductVariant } from "../../models/ProductVariant.js";

import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { VariantOption } from "../../models/VariantOption.js";
import { Op } from "sequelize";

import { PaymentMethod } from "../../models/PaymentMethod.js";
import { DeliveryMethod } from "../../models/DeliveryMethod.js";
import { UserWallet } from "../../models/UserWallet.js";
import { WalletTransaction } from "../../models/WalletTransaction.js";
import Connect from "../../config/database.js";

// Admin: Get all orders
export const getAllOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const offset = (page - 1) * limit;
        const status = req.query.status;
        const search = req.query.search;

        // Find user's store
        const userStore = await Store.findOne({ where: { userId: req.session.user.id } });

        const where = {};
        if (status) where.status = status;
        if (search) {
            where.orderNumber = { [Op.like]: `%${search}%` };
        }

        if (req.session.user.role !== 'super_admin') {
            // Logic for non-superadmin (implied)
        }

        // If user has a store, ONLY show that store's orders
        if (userStore) {
            where.storeId = userStore.id;
        }

        const { rows: orders, count } = await Order.findAndCountAll({
            where,
            include: [
                { model: User, attributes: ['id', 'name', 'email'] },
                { model: OrderItem, include: [Product] },
                { model: Coupon },
                { model: Store },
                { model: PaymentMethod },
                { model: DeliveryMethod }
            ],
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        res.render("admin/Orders/Index", {
            title: "Order Management",
            orders,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            status,
            search
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};



// Get single order details
export const getOrderDetails = async (req, res) => {
    try {

        if (!req.session.user) {
            return res.redirect("/login");
        }


        const { id } = req.params;
        const order = await Order.findByPk(id, {
            include: [
                { model: User },
                {
                    model: OrderItem,
                    include: [
                        { model: Product },
                        {
                            model: ProductVariant,
                            as: 'productVariant',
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
                    ]
                },
                { model: Coupon },
                { model: Payment },
                { model: PaymentMethod },
                { model: DeliveryMethod }
            ]
        });

        if (!order) {
            return res.status(404).send("Order not found");
        }

        const paymentMethods = await PaymentMethod.findAll({ where: { isActive: true } });

        res.render("admin/Orders/Details", {
            title: `Order ${order.orderNumber}`,
            order,
            paymentMethods
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};


// Update order status (Admin)
export const updateOrderStatus = async (req, res) => {
    const t = await Connect.transaction();
    try {
        const { id } = req.params;
        const { status, trackingNumber, paymentStatus, paymentMethodId } = req.body;

        const order = await Order.findByPk(id, { transaction: t });
        if (!order) {
            await t.rollback();
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // --- Refund Logic ---
        // If status is changed to cancelled/refunded OR paymentStatus changed to refunded
        // AND the current paymentStatus is 'paid' (money is already in the system)
        const isRequestingRefund = status === 'cancelled' || status === 'refunded' || paymentStatus === 'refunded';

        if (isRequestingRefund && order.paymentStatus === 'paid') {
            // 1. Get or Create user wallet
            let wallet = await UserWallet.findOne({ where: { userId: order.userId }, transaction: t });
            if (!wallet) {
                wallet = await UserWallet.create({ userId: order.userId, balance: 0 }, { transaction: t });
            }

            // 2. Add amount to wallet balance
            const refundAmount = parseFloat(order.totalPrice);
            await wallet.increment('balance', { by: refundAmount, transaction: t });

            // 3. Create wallet transaction record
            await WalletTransaction.create({
                userId: order.userId,
                amount: refundAmount,
                type: 'refund',
                status: 'completed',
                description: `Refund for Order #${order.orderNumber} (Admin Action)`,
                referenceId: order.orderNumber,
                paymentMethod: 'system'
            }, { transaction: t });

            // 4. Update order with status AND mark as refunded
            await order.update({
                status: status || order.status,
                trackingNumber,
                paymentStatus: 'refunded',
                paymentMethodId
            }, { transaction: t });

        } else {
            // Normal update if no refund is triggered
            await order.update({ status, trackingNumber, paymentStatus, paymentMethodId }, { transaction: t });
        }

        await t.commit();
        res.json({ success: true, message: "Order updated successfully" + (isRequestingRefund && order.paymentStatus === 'paid' ? " and refund processed." : "") });
    } catch (err) {
        if (t) await t.rollback();
        res.status(500).json({ success: false, message: err.message });
    }
};

// Cancel order (Customer)
export const cancelOrder = async (req, res) => {
    const t = await Connect.transaction();
    try {
        const { id } = req.params;
        const userId = req.session.user.id;

        const order = await Order.findOne({ where: { id, userId }, transaction: t });
        if (!order) {
            await t.rollback();
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (!['pending', 'processing'].includes(order.status)) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: "Order cannot be cancelled"
            });
        }

        // Restore product quantities
        const orderItems = await OrderItem.findAll({ where: { orderId: id }, transaction: t });
        for (const item of orderItems) {
            await Product.increment('qty', {
                by: item.quantity,
                where: { id: item.productId },
                transaction: t
            });
        }

        // --- Refund Logic for Customer Cancellation ---
        if (order.paymentStatus === 'paid') {
            let wallet = await UserWallet.findOne({ where: { userId }, transaction: t });
            if (!wallet) {
                wallet = await UserWallet.create({ userId, balance: 0 }, { transaction: t });
            }

            const refundAmount = parseFloat(order.totalPrice);
            await wallet.increment('balance', { by: refundAmount, transaction: t });

            await WalletTransaction.create({
                userId,
                amount: refundAmount,
                type: 'refund',
                status: 'completed',
                description: `Refund for Order #${order.orderNumber} (Self-Cancelled)`,
                referenceId: order.orderNumber,
                paymentMethod: 'system'
            }, { transaction: t });

            await order.update({ status: 'cancelled', paymentStatus: 'refunded' }, { transaction: t });
        } else {
            await order.update({ status: 'cancelled' }, { transaction: t });
        }

        await t.commit();
        res.json({ success: true, message: "Order cancelled" + (order.paymentStatus === 'paid' ? " and amount refunded." : "") });
    } catch (err) {
        if (t) await t.rollback();
        res.status(500).json({ success: false, message: err.message });
    }
};

// Get order statistics
export const getOrderStats = async (req, res) => {
    try {
        const stats = {
            total: await Order.count(),
            pending: await Order.count({ where: { status: 'pending' } }),
            processing: await Order.count({ where: { status: 'processing' } }),
            shipped: await Order.count({ where: { status: 'shipped' } }),
            delivered: await Order.count({ where: { status: 'delivered' } }),
            cancelled: await Order.count({ where: { status: 'cancelled' } }),
            totalRevenue: await Order.sum('totalPrice', {
                where: { status: { [Op.ne]: 'cancelled' } }
            }) || 0
        };

        res.json({ success: true, stats });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
