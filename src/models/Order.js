import { INTEGER, STRING, DECIMAL, ENUM, TEXT } from "sequelize";
import Connect from "../config/database.js";

// Import Related Models
import { PaymentMethod } from "./PaymentMethod.js";
import { Coupon } from "./Coupon.js";
import { Store } from "./Store.js";
import { OrderItem } from "./OrderItem.js";
import { DeliveryMethod } from "./DeliveryMethod.js";

export const Order = Connect.define('order', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    orderNumber: { type: STRING, unique: true, allowNull: false },
    totalPrice: { type: DECIMAL(10, 2), allowNull: false },
    subtotal: { type: DECIMAL(10, 2), allowNull: false },
    shipping: { type: DECIMAL(10, 2), defaultValue: 0 },
    discount: { type: DECIMAL(10, 2), defaultValue: 0 },
    status: {
        type: ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'),
        defaultValue: 'pending'
    },
    paymentStatus: {
        type: ENUM('pending', 'paid', 'failed', 'refunded'),
        defaultValue: 'pending'
    },
    paymentMethodId: { type: INTEGER, allowNull: true },
    shippingAddress: { type: TEXT, allowNull: false },
    billingAddress: { type: TEXT, allowNull: true },
    notes: { type: TEXT, allowNull: true },
    trackingNumber: { type: STRING, allowNull: true },
    couponId: { type: INTEGER, allowNull: true },
    deliveryMethodId: { type: INTEGER, allowNull: true },
    storeId: { type: INTEGER, allowNull: true },
    userId: { type: INTEGER, allowNull: true }
});

// --- DEFINE ORDER RELATIONSHIPS HERE ---

// Order <-> Store
Order.belongsTo(Store, { foreignKey: 'storeId' });
Store.hasMany(Order, { foreignKey: 'storeId' });

// Order <-> OrderItem
Order.hasMany(OrderItem, { foreignKey: 'orderId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// Order <-> PaymentMethod
Order.belongsTo(PaymentMethod, { foreignKey: 'paymentMethodId' });

// Order <-> Coupon
Order.belongsTo(Coupon, { foreignKey: 'couponId', allowNull: true });
Coupon.hasMany(Order, { foreignKey: 'couponId' });

// Order <-> DeliveryMethod
Order.belongsTo(DeliveryMethod, { foreignKey: 'deliveryMethodId' });
DeliveryMethod.hasMany(Order, { foreignKey: 'deliveryMethodId' });

export default Order;
