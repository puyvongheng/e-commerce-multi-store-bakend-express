import { INTEGER, DECIMAL, STRING, ENUM } from "sequelize";
import Connect from "../config/database.js";

export const WalletTransaction = Connect.define("wallet_transaction", {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: INTEGER, allowNull: false },
    storeId: { type: INTEGER, allowNull: true },
    amount: { type: DECIMAL(15, 2), allowNull: false },
    type: { type: ENUM('topup', 'purchase', 'refund', 'transfer'), allowNull: false },
    status: { type: ENUM('pending', 'completed', 'failed', 'expired'), defaultValue: 'pending' },
    paymentMethod: { type: STRING, defaultValue: 'khqr' },
    referenceId: { type: STRING, allowNull: true }, // MD5 or transaction ID
    description: { type: STRING, allowNull: true }
});

export default WalletTransaction;
