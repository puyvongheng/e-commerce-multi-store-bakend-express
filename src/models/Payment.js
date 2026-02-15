import { INTEGER, STRING, DECIMAL, ENUM, DATE, TEXT } from "sequelize";
import Connect from "../config/database.js";
import { Order } from "./Order.js";
import { PaymentMethod } from "./PaymentMethod.js";

export const Payment = Connect.define('payment', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    transactionId: { type: STRING, unique: true, allowNull: false },
    amount: { type: DECIMAL(10, 2), allowNull: false },
    orderId: { type: INTEGER, allowNull: false },
    paymentMethodId: { type: INTEGER, allowNull: true },
    status: { type: ENUM('pending', 'completed', 'failed', 'refunded'), defaultValue: 'pending' },
    paymentDate: { type: DATE, allowNull: true },
    notes: { type: TEXT, allowNull: true }
});

// Relationships
Payment.belongsTo(Order, { foreignKey: 'orderId' });
Payment.belongsTo(PaymentMethod, { foreignKey: 'paymentMethodId' });

Order.hasOne(Payment, { foreignKey: 'orderId' });
PaymentMethod.hasMany(Payment, { foreignKey: 'paymentMethodId' });

export default Payment;
