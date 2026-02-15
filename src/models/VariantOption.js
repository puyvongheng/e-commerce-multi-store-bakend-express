import { INTEGER } from "sequelize";
import Connect from "../config/database.js";
import { AttributeOption } from "./AttributeOption.js";
import { ProductVariant } from "./ProductVariant.js";

export const VariantOption = Connect.define('variantOption', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    productVariantId: { type: INTEGER, allowNull: false },
    attributeOptionId: { type: INTEGER, allowNull: false }
}, {
    timestamps: false
});

// Relationships
VariantOption.belongsTo(AttributeOption, { foreignKey: 'attributeOptionId' });
AttributeOption.hasMany(VariantOption, { foreignKey: 'attributeOptionId' });

VariantOption.belongsTo(ProductVariant, { foreignKey: 'productVariantId' });
ProductVariant.hasMany(VariantOption, { foreignKey: 'productVariantId', as: 'variantOptions' });

// Many-to-Many Bridge
ProductVariant.belongsToMany(AttributeOption, { through: VariantOption, foreignKey: 'productVariantId' });
AttributeOption.belongsToMany(ProductVariant, { through: VariantOption, foreignKey: 'attributeOptionId' });

export default VariantOption;
