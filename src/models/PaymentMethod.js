import { INTEGER, STRING, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";

export const PaymentMethod = Connect.define('paymentMethod', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false },
    code: { type: STRING, unique: true, allowNull: false },
    isActive: { type: BOOLEAN, defaultValue: true },
    icon: { type: STRING, defaultValue: 'fas fa-wallet' }
});

export default PaymentMethod;
// Note: Payment and Order relationships are defined in their respective files.
