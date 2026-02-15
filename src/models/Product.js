import Connect from "../config/database.js";
import { INTEGER, STRING, TEXT, DECIMAL, BOOLEAN, ENUM, JSON as JSONTYPE, FLOAT } from "sequelize";

// Import Related Models
import { Category } from "./Category.js";
import { Store } from "./Store.js";
import { OrderItem } from "./OrderItem.js";
import { Favorite } from "./Favorite.js";
import { CartItem } from "./Cart.js";
import { StockLog } from "./StockLog.js";
import { ProductVariant } from "./ProductVariant.js";

export const Product = Connect.define('product', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    name: { type: STRING(200), allowNull: false },
    description: { type: TEXT, allowNull: true },

    // តម្លៃលក់ពិត ដែលអតិថិជនត្រូវបង់
    price: { type: DECIMAL(10, 2), allowNull: false, defaultValue: 0 },


    // តម្លៃដើម ឬ តម្លៃមុនបញ្ចុះ
    // ប្រើសម្រាប់បង្ហាញប្រៀបធៀប (show discount)

    comparePrice: { type: DECIMAL(10, 2), allowNull: true },

    // តម្លៃដើមទុន ដែលអ្នកទិញមក
    // ប្រើសម្រាប់គណនាចំណេញ/ខាត

    costPrice: { type: DECIMAL(10, 2), allowNull: true },

    qty: { type: INTEGER, allowNull: false, defaultValue: 0 },
    sku: { type: STRING(100), unique: true, allowNull: true },
    image: { type: STRING, allowNull: true },

    // បញ្ជីរូបភាពផលិតផល (multiple images)

    images: { type: JSONTYPE, allowNull: true },
    categoryId: { type: INTEGER, allowNull: true },
    storeId: { type: INTEGER, allowNull: true },
    status: { type: ENUM('active', 'inactive', 'draft'), defaultValue: 'active' },
    salesCount: { type: INTEGER, defaultValue: 0 },
    views: { type: INTEGER, defaultValue: 0 },

});



// --- DEFINE ALL PRODUCT RELATIONSHIPS HERE ---

// Product <-> Category
Product.belongsTo(Category, { foreignKey: 'categoryId' });
Category.hasMany(Product, { foreignKey: 'categoryId' });

// Product <-> Store
Product.belongsTo(Store, { foreignKey: 'storeId' });
Store.hasMany(Product, { foreignKey: 'storeId' });

// Product <-> ProductVariant
Product.hasMany(ProductVariant, { foreignKey: 'productId', onDelete: 'CASCADE' });
ProductVariant.belongsTo(Product, { foreignKey: 'productId' });

// Product <-> OrderItem
Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

// Product <-> Favorite
Product.hasMany(Favorite, { foreignKey: 'productId' });
Favorite.belongsTo(Product, { foreignKey: 'productId' });

// Product <-> CartItem
Product.hasMany(CartItem, { foreignKey: 'productId' });
CartItem.belongsTo(Product, { foreignKey: 'productId' });

// Product <-> StockLog
Product.hasMany(StockLog, { foreignKey: 'productId' });
StockLog.belongsTo(Product, { foreignKey: 'productId' });
StockLog.belongsTo(ProductVariant, { foreignKey: 'productVariantId' });
ProductVariant.hasMany(StockLog, { foreignKey: 'productVariantId' });

export default Product;
