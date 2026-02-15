import { INTEGER, DECIMAL, BOOLEAN, STRING } from "sequelize";
import Connect from "../config/database.js";

export const UserWallet = Connect.define("user_wallet", {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
        type: INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    balance: {
        type: DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
    },

    isActive: {
        type: BOOLEAN,
        defaultValue: true
    }
});

export default UserWallet;
