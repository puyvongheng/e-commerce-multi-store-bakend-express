import { INTEGER, STRING, BOOLEAN, DataTypes } from "sequelize";
import Connect from "../config/database.js";

export const Table = Connect.define('table', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    tableNumber: {
        type: INTEGER,
        allowNull: false
    },
    tableName: { type: STRING, allowNull: true },
    capacity: { type: INTEGER, defaultValue: 4 },
    isActive: { type: BOOLEAN, defaultValue: true },
    storeId: { type: INTEGER, allowNull: false }
}, {
    indexes: [
        {
            unique: true,
            fields: ['storeId', 'tableNumber']
        }
    ]
});

export default Table;
