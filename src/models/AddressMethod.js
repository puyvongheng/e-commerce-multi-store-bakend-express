import { INTEGER, STRING, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";
import { User } from "./User.js";

export const AddressMethod = Connect.define('addressMethod', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false }, // Display Name (e.g., "Home Delivery", "Store Pickup")
    code: { type: STRING, unique: true, allowNull: false }, // Slug (e.g., "delivery", "pickup")
    price: { type: INTEGER, defaultValue: 0 }, // Optional cost for this method
    isActive: { type: BOOLEAN, defaultValue: true },
    description: { type: STRING, allowNull: true }
});



