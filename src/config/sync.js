import Connect from "./database.js";

const cleanupIndexes = async () => {
    console.log("🧹 Cleaning up redundant indexes on 'products' table...");
    try {
        const [indexes] = await Connect.query("SHOW INDEX FROM products");
        for (const idx of indexes) {
            if (idx.Key_name.startsWith('slug_') || idx.Key_name.startsWith('sku_') || idx.Key_name.startsWith('products_sku_')) {
                console.log(`🗑️ Dropping index: ${idx.Key_name}`);
                await Connect.query(`ALTER TABLE products DROP INDEX ${idx.Key_name}`);
            }
        }
    } catch (e) {
        console.warn("⚠️ Cleanup warning (table might not exist yet or no indexes):", e.message);
    }
};

const syncDatabase = async () => {
    try {
        console.log("🔄 Synchronizing database schema (alter: true)...");

        await cleanupIndexes();

        console.log("📡 Synchronizing database schema (alter: true)...");
        await Connect.sync({ alter: true });

        console.log("✅ Database schema updated successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Database sync failed:", err);
        process.exit(1);
    }
};

syncDatabase();
