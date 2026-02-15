import { INTEGER, STRING } from "sequelize";
import Connect from "../config/database.js";
import { AttributeOption } from "./AttributeOption.js";

export const Attribute = Connect.define('attribute', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false } // e.g., 'Color', 'Size'
});

// Relationships
Attribute.hasMany(AttributeOption, { foreignKey: 'attributeId', onDelete: 'CASCADE' });
AttributeOption.belongsTo(Attribute, { foreignKey: 'attributeId' });

export default Attribute;
