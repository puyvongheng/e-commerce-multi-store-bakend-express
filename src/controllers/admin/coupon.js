import { Coupon } from "../../models/Coupon.js";
import { Order } from "../../models/Order.js";
import { Store } from "../../models/Store.js";

import { Cart, CartItem } from "../../models/Cart.js";
import { Product } from "../../models/Product.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Op } from "sequelize";

// Get all coupons
export const getAllCoupons = async (req, res) => {
    try {
        const user = req.session?.user || null;

        // Build where clause for filtering coupons
        const whereClause = {};

        // If user is logged in, fetch their store and filter by it
        if (user) {
            const userStore = await Store.findOne({ where: { userId: user.id } });
            if (userStore) {
                whereClause.storeId = userStore.id;
            }
            whereClause.userId = user.id;
        }

        const coupons = await Coupon.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });

        res.render("admin/Coupons/Index", {
            title: "Coupon Management",
            coupons
        });
    } catch (err) {
        console.error("Error fetching coupons:", err);
        res.status(500).send(err.message);
    }
};

// Create coupon
export const createCoupon = async (req, res) => {
    try {
        const user = req.session?.user || null;

        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const {
            code, type, value, minPurchase, maxDiscount,
            usageLimit, startDate, endDate, isActive
        } = req.body;

        // Get user's store
        const userStore = await Store.findOne({ where: { userId: user.id } });

        const coupon = await Coupon.create({
            code: code.toUpperCase(),
            type,
            value,
            minPurchase: minPurchase || 0,
            maxDiscount,
            usageLimit,
            startDate,
            endDate,
            isActive: isActive !== undefined ? isActive : true,
            userId: user.id,
            storeId: userStore ? userStore.id : null
        });

        res.json({ success: true, coupon });
    } catch (err) {
        console.error("Error creating coupon:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// Update coupon
export const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (updates.code) {
            updates.code = updates.code.toUpperCase();
        }

        const coupon = await Coupon.findByPk(id);
        if (!coupon) {
            return res.status(404).json({ success: false, message: "Coupon not found" });
        }

        await coupon.update(updates);
        res.json({ success: true, coupon });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Delete coupon
export const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        await Coupon.destroy({ where: { id } });
        res.json({ success: true, message: "Coupon deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Validate coupon (for checkout)
export const validateCoupon = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.session.user.id; // User must be logged in
        const now = new Date();

        // Fetch Coupon
        const coupon = await Coupon.findOne({
            where: {
                code: code.toUpperCase(),
                isActive: true,
                startDate: { [Op.lte]: now },
                endDate: { [Op.gte]: now }
            }
        });

        if (!coupon) {
            return res.json({ success: false, message: "Invalid or expired coupon" });
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return res.json({ success: false, message: "Coupon usage limit reached" });
        }

        // Check if user has already used this coupon
        const existingOrder = await Order.findOne({
            where: {
                userId,
                couponId: coupon.id,
                status: { [Op.ne]: 'cancelled' }
            }
        });

        if (existingOrder) {
            return res.json({ success: false, message: "You have already used this coupon" });
        }

        // Fetch Cart to validate against actual items
        const cart = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                include: [
                    { model: Product },
                    { model: ProductVariant, as: 'productVariant' }
                ]
            }
        });

        if (!cart || cart.cartItems.length === 0) {
            return res.json({ success: false, message: "Cart is empty" });
        }

        let eligibleSubtotal = 0;
        let grandSubtotal = 0;

        // Calculate Grand Total and Eligible Subtotal (if store specific)
        for (const item of cart.cartItems) {
            const itemPrice = item.productVariant ? parseFloat(item.productVariant.price) : parseFloat(item.product.price);
            const lineTotal = itemPrice * item.quantity;
            grandSubtotal += lineTotal;

            // If coupon is store-specific, only count items from that store
            if (coupon.storeId) {
                if (item.product.storeId === coupon.storeId) {
                    eligibleSubtotal += lineTotal;
                }
            } else {
                // Platform coupon applies to everything
                eligibleSubtotal += lineTotal;
            }
        }

        // Verification Logic
        if (coupon.storeId && eligibleSubtotal === 0) {
            return res.json({
                success: false,
                message: "This coupon is not valid for any items in your cart"
            });
        }

        if (eligibleSubtotal < coupon.minPurchase) {
            return res.json({
                success: false,
                message: `Minimum purchase of $${coupon.minPurchase} required${coupon.storeId ? ' (from specific store)' : ''}`
            });
        }

        // Calculate Discount
        let discount = 0;
        if (coupon.type === 'percentage') {
            discount = (eligibleSubtotal * coupon.value) / 100;
            if (coupon.maxDiscount) {
                discount = Math.min(discount, coupon.maxDiscount);
            }
        } else {
            discount = Math.min(coupon.value, eligibleSubtotal);
        }

        res.json({
            success: true,
            coupon: {
                id: coupon.id,
                code: coupon.code,
                type: coupon.type,
                discount: parseFloat(discount.toFixed(2)) // Send back calculated discount
            }
        });
    } catch (err) {
        console.error("Validate Coupon Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};
