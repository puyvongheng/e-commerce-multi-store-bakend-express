import { INTEGER, STRING, ENUM } from "sequelize";
import Connect from "../config/database.js";

export const StockLog = Connect.define('stockLog', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    productId: { type: INTEGER, allowNull: false },
    productVariantId: { type: INTEGER, allowNull: true },

    oldStock: { type: INTEGER, allowNull: false },
    newStock: { type: INTEGER, allowNull: false },

    // changeQty: { type: INTEGER, allowNull: false },
    reason: { type: STRING, allowNull: true },
    type: {
        type: ENUM('manual', 'order_placed', 'order_cancelled', 'order_refunded', 'restock'),
        defaultValue: 'manual'
    },
    userId: { type: INTEGER, allowNull: true }
});

export default StockLog;
