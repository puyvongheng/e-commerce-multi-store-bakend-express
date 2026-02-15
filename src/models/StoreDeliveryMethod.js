import { INTEGER, BOOLEAN, DECIMAL } from "sequelize";
import Connect from "../config/database.js";

export const StoreDeliveryMethod = Connect.define('store_delivery_method', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    storeId: { type: INTEGER, allowNull: false },
    deliveryMethodId: { type: INTEGER, allowNull: false },
    price: { type: DECIMAL(10, 2), defaultValue: 0 },
    isActive: { type: BOOLEAN, defaultValue: true }
});

export default StoreDeliveryMethod;
