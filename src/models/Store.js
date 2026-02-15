import { INTEGER, STRING, TEXT, BOOLEAN, DOUBLE } from "sequelize";
import Connect from "../config/database.js";

// Import Related Models for associations
import { Table } from "./Table.js";
import { Coupon } from "./Coupon.js";
import { StoreDeliveryMethod } from "./StoreDeliveryMethod.js";

export const Store = Connect.define('store', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false },
    description: { type: TEXT, allowNull: true },
    logo: { type: STRING, allowNull: true },
    coverImage: { type: STRING, allowNull: true },
    address: { type: TEXT, allowNull: true },
    lng: { type: DOUBLE, allowNull: true },

    lat: { type: DOUBLE, allowNull: true },
    businessType: { type: STRING, allowNull: true },
    isActive: { type: BOOLEAN, defaultValue: true },
    userId: { type: INTEGER, allowNull: true },
    telegram: { type: STRING, allowNull: true },
    telegramBotToken: { type: STRING, allowNull: true },
    telegramGroupId: { type: STRING, allowNull: true },
    isVerified: { type: BOOLEAN, defaultValue: false }
});



// Relationships (Excluding User to prevent circular dependency - User.js handles it)
Store.hasMany(Table, { foreignKey: 'storeId' });
Table.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Coupon, { foreignKey: 'storeId' });
Coupon.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(StoreDeliveryMethod, { foreignKey: 'storeId' });
StoreDeliveryMethod.belongsTo(Store, { foreignKey: 'storeId' });

export default Store;
