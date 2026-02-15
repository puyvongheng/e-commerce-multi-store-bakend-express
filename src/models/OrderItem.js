import Connect from "../config/database.js";
import { INTEGER, DECIMAL } from "sequelize";
import { ProductVariant } from "./ProductVariant.js";

export const OrderItem = Connect.define('orderItem', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    orderId: { type: INTEGER, allowNull: false },
    productId: { type: INTEGER, allowNull: false },
    productVariantId: { type: INTEGER, allowNull: true },
    quantity: { type: INTEGER, allowNull: false },
    price: { type: DECIMAL(10, 2), allowNull: false },
    subtotal: { type: DECIMAL(10, 2), allowNull: false }
});

// Relationships
// Explicitly name the association 'productVariant' to match default behaviors and prevent confusion
OrderItem.belongsTo(ProductVariant, { foreignKey: 'productVariantId', as: 'productVariant' });
ProductVariant.hasMany(OrderItem, { foreignKey: 'productVariantId', as: 'orderItems' });

export default OrderItem;
