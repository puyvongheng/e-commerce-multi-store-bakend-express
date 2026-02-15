
import { Sequelize } from "sequelize";
import env from "../src/config/env.js";

const sequelize = new Sequelize(
    env.DB.NAME,
    env.DB.USER,
    env.DB.PASS,
    {
        host: env.DB.HOST,
        dialect: env.DB.DIALECT,
        logging: console.log,
    }
);

const runMigration = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connection established.");

        const queryInterface = sequelize.getQueryInterface();

        // check if column already exists
        const tableDescription = await queryInterface.describeTable('users');
        if (!tableDescription.coins) {
            await queryInterface.addColumn('users', 'coins', {
                type: Sequelize.INTEGER,
                defaultValue: 0
            });
            console.log("✅ Added 'coins' column to 'users' table.");
        } else {
            console.log("ℹ️ 'coins' column already exists.");
        }

    } catch (error) {
        console.error("Migration failed:", error);
    } finally {
        await sequelize.close();
    }
};

runMigration();
