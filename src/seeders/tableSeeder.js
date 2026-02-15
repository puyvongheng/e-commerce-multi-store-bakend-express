import { Table } from "../models/Table.js";
import { Store } from "../models/Store.js";

export const seedTables = async () => {
    try {
        // Find the first store (or create one if needed)
        let store = await Store.findOne();

        if (!store) {
            console.log("📦 No store found, creating demo store...");
            store = await Store.create({
                name: "Demo Restaurant",
                description: "A beautiful restaurant with great food",
                businessType: "Food",
                isActive: true
            });
        }
        // Check if tables already exist
        const existingTables = await Table.count({ where: { storeId: store.id } });

        if (existingTables > 0) {
            console.log(`✅ Tables already exist for store: ${store.name}`);
            return;
        }

        // Create 12 tables for the store
        const tables = [];
        for (let i = 1; i <= 12; i++) {
            tables.push({
                tableNumber: i.toString(),
                tableName: `Table ${i}`,
                capacity: i <= 4 ? 2 : i <= 8 ? 4 : 6, // Varying capacities
                storeId: store.id,
                isActive: true
            });
        }

        await Table.bulkCreate(tables);
        console.log(`✅ Created ${tables.length} tables for store: ${store.name}`);
    } catch (error) {
        console.error("❌ Error seeding tables:", error);
    }
};
