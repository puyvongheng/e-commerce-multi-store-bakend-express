import Connect from "../config/database.js";
import { seedCategories } from "./categorySeeder.js";
import { seedTables } from "./tableSeeder.js";

const runSeeders = async () => {
    try {
        console.log("🌱 Starting seeders...");

        // Sync database first
        await Connect.sync({ alter: false });
        console.log("✅ Database synced");

        // Run seeders
        await seedCategories();
        await seedTables();

        console.log("✅ All seeders completed successfully");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeder error:", error);
        process.exit(1);
    }
};

runSeeders();
