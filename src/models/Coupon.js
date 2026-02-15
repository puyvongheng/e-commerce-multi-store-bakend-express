import { INTEGER, STRING, ENUM, DECIMAL, DATE, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";

export const Coupon = Connect.define('coupon', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: INTEGER, allowNull: true },
    storeId: { type: INTEGER, allowNull: true },
    code: { type: STRING, unique: true, allowNull: false },
    type: { type: ENUM('percentage', 'fixed'), defaultValue: 'percentage' },
    value: { type: DECIMAL(10, 2), allowNull: false },
    minPurchase: { type: DECIMAL(10, 2), defaultValue: 0 },
    maxDiscount: { type: DECIMAL(10, 2), allowNull: true },
    usageLimit: { type: INTEGER, allowNull: true },
    usedCount: { type: INTEGER, defaultValue: 0 },
    startDate: { type: DATE, allowNull: false },
    endDate: { type: DATE, allowNull: false },
    isActive: { type: BOOLEAN, defaultValue: true }
});

export default Coupon;
