import { INTEGER, STRING, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";

export const Address = Connect.define('address', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: INTEGER, allowNull: false },
    fullName: { type: STRING, allowNull: false },
    phone: { type: STRING, allowNull: false },
    addressLine1: { type: STRING, allowNull: false },
    addressLine2: { type: STRING, allowNull: true },
    city: { type: STRING, allowNull: false },
    state: { type: STRING, allowNull: true },
    postalCode: { type: STRING, allowNull: true },
    country: { type: STRING, allowNull: false, defaultValue: 'Cambodia' },
    isDefault: { type: BOOLEAN, defaultValue: false }
});

export default Address;
