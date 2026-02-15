import { INTEGER } from "sequelize";
import Connect from "../config/database.js";
import { Category } from "./Category.js";
import { Attribute } from "./Attribute.js";

export const CategoryAttribute = Connect.define('categoryAttribute', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    categoryId: { type: INTEGER, allowNull: false },
    attributeId: { type: INTEGER, allowNull: false }
}, {
    timestamps: false
});

CategoryAttribute.belongsTo(Category, { foreignKey: 'categoryId' });
CategoryAttribute.belongsTo(Attribute, { foreignKey: 'attributeId' });

Category.belongsToMany(Attribute, { through: CategoryAttribute, foreignKey: 'categoryId' });
Attribute.belongsToMany(Category, { through: CategoryAttribute, foreignKey: 'attributeId' });

