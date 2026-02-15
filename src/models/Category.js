import Connect from "../config/database.js";
import { INTEGER, STRING, TEXT } from "sequelize";

export const Category = Connect.define('category', {
    id: {
        type: INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
    },
    name: {
        type: STRING(100),
        allowNull: false
    },
    image: { type: STRING, allowNull: true },
    parentId: { type: INTEGER, allowNull: true }
});

// Relationships
Category.hasMany(Category, { as: 'subcategories', foreignKey: 'parentId' });
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parentId' });

// Product relationship is handled in Product.js
// Attribute relationship is handled in CategoryAttribute.js 
// but we add it here too if we want direct usage.
// import { Attribute } from "./Attribute.js";
// import { CategoryAttribute } from "./CategoryAttribute.js";
// Category.belongsToMany(Attribute, { through: CategoryAttribute, foreignKey: 'categoryId' });

export default Category;
