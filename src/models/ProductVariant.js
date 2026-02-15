import { INTEGER, STRING, DECIMAL } from "sequelize";
import Connect from "../config/database.js";

export const ProductVariant = Connect.define('productVariant', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    productId: { type: INTEGER, allowNull: false },
    sku: { type: STRING, unique: true, allowNull: true },
    price: { type: DECIMAL(10, 2), allowNull: true },
    // comparePrice: { type: DECIMAL(10, 2), allowNull: true },
    // costPrice: { type: DECIMAL(10, 2), allowNull: true },
    qty: { type: INTEGER, defaultValue: 0 },
    image: { type: STRING, allowNull: true },

},
    {
        indexes: [
            { fields: ['productId'] },
            { fields: ['sku'] },
        ],
    }


);

export default ProductVariant;
