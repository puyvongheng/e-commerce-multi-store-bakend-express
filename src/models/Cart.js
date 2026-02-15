import { INTEGER, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";
import { ProductVariant } from "./ProductVariant.js";

export const Cart = Connect.define('cart', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: INTEGER, allowNull: false }
});

export const CartItem = Connect.define('cartItem', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    cartId: { type: INTEGER, allowNull: false },
    productId: { type: INTEGER, allowNull: false },
    quantity: { type: INTEGER, defaultValue: 1, allowNull: false },
    isSavedLater: { type: BOOLEAN, defaultValue: false },
    productVariantId: { type: INTEGER, allowNull: true }
});

// Relationships WITHIN this file
Cart.hasMany(CartItem, { foreignKey: 'cartId', onDelete: 'CASCADE' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId' });

// Association with ProductVariant (No circular dependency as ProductVariant doesn't import Cart)
CartItem.belongsTo(ProductVariant, { foreignKey: 'productVariantId', as: 'productVariant' });
ProductVariant.hasMany(CartItem, { foreignKey: 'productVariantId' });

export default Cart;
