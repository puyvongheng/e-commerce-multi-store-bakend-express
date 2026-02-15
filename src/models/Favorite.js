import { INTEGER } from "sequelize";
import Connect from "../config/database.js";

export const Favorite = Connect.define('favorite', {
    id: { type: INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: INTEGER, allowNull: false },
    productId: { type: INTEGER, allowNull: false }
});

export default Favorite;
