import { INTEGER, STRING, ENUM, BOOLEAN } from "sequelize";
import Connect from "../config/database.js";
import bcrypt from "bcrypt";

// Import Child Models
import { Store } from "./Store.js";
import { Favorite } from "./Favorite.js";
import { Cart } from "./Cart.js";
import { Order } from "./Order.js";
import { Address } from "./Address.js";
import { StockLog } from "./StockLog.js";
import { Coupon } from "./Coupon.js";
import { UserWallet } from "./UserWallet.js";
import { WalletTransaction } from "./WalletTransaction.js";

export const User = Connect.define("user", {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: STRING, allowNull: false },
    email: { type: STRING, unique: true, allowNull: false },
    password: { type: STRING, allowNull: false },
    phone: { type: STRING, allowNull: true },
    role: { type: ENUM('admin', 'seller', 'customer'), defaultValue: "customer" },
    avatar: { type: STRING, allowNull: true },
    isActive: { type: BOOLEAN, defaultValue: true },
    emailVerified: { type: BOOLEAN, defaultValue: false },
    coins: { type: INTEGER, defaultValue: 0 }
}, {
    hooks: {
        beforeCreate: async (user) => {
            user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
            if (user.changed("password")) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        }
    }
});

// --- DEFINE ALL USER RELATIONSHIPS HERE ---
// This prevents circular dependency issues in ESM

// User <-> Favorite
User.hasMany(Favorite, { foreignKey: 'userId' });
Favorite.belongsTo(User, { foreignKey: 'userId' });

// User <-> Cart
User.hasOne(Cart, { foreignKey: 'userId' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// User <-> Order
User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

// User <-> Address
User.hasMany(Address, { foreignKey: 'userId' });
Address.belongsTo(User, { foreignKey: 'userId' });

// User <-> StockLog (Admin who logged)
User.hasMany(StockLog, { foreignKey: 'userId' });
StockLog.belongsTo(User, { foreignKey: 'userId' });

// User <-> Coupon
User.hasMany(Coupon, { foreignKey: 'userId' });
Coupon.belongsTo(User, { foreignKey: 'userId' });

// User <-> Store
User.hasOne(Store, { foreignKey: 'userId' });
Store.belongsTo(User, { foreignKey: 'userId' });

// User <-> UserWallet
User.hasOne(UserWallet, { foreignKey: 'userId' });
UserWallet.belongsTo(User, { foreignKey: 'userId' });

// User <-> WalletTransaction
User.hasMany(WalletTransaction, { foreignKey: 'userId' });
WalletTransaction.belongsTo(User, { foreignKey: 'userId' });

export default User;