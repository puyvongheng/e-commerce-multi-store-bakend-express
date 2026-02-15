import Connect from "../config/database.js";
import { INTEGER, STRING, BOOLEAN } from "sequelize";

export const Slide = Connect.define('slide', {
    id: {
        type: INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
    },
    title: {
        type: STRING,
        allowNull: true
    },
    image: {
        type: STRING,
        allowNull: false
    },
    link: {
        type: STRING,
        allowNull: true
    },
    order: {
        type: INTEGER,
        defaultValue: 0
    },
    isActive: {
        type: BOOLEAN,
        defaultValue: true
    }
});

export default Slide;
