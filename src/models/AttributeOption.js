import { INTEGER, STRING } from "sequelize";
import Connect from "../config/database.js";

export const AttributeOption = Connect.define('attributeOption', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    attributeId: { type: INTEGER, allowNull: false },
    value: { type: STRING, allowNull: false } // e.g., 'Red', 'XL'
});

// Relationships with Attribute are defined in Attribute.js
// but we add Variant relationships here.

export default AttributeOption;
