import { INTEGER, STRING, TEXT, DOUBLE } from "sequelize";
import Connect from "../config/database.js";
import { StoreDeliveryMethod } from "./StoreDeliveryMethod.js";

export const DeliveryMethod = Connect.define('delivery_method', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false },
    multiplier: { type: DOUBLE, defaultValue: 1.0 },
    description: { type: TEXT, allowNull: true }
});

// Relationships
DeliveryMethod.hasMany(StoreDeliveryMethod, { foreignKey: 'deliveryMethodId' });
StoreDeliveryMethod.belongsTo(DeliveryMethod, { foreignKey: 'deliveryMethodId' });

export default DeliveryMethod;
