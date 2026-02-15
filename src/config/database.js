import { Sequelize } from "sequelize";
import env from "./env.js";

const Connect = new Sequelize(
    env.DB.NAME,
    env.DB.USER,
    env.DB.PASS,
    {
        host: env.DB.HOST,
        dialect: env.DB.DIALECT,
        logging: false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

export default Connect;
