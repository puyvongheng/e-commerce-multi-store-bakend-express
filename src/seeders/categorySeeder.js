import { Category } from "../models/Category.js";
import Connect from "../config/database.js";

const categories = [
    {
        name: "Foods",
        subcategories: [
            "Meat", "Seafood", "Fruits", "Vegetables", "Beverages",
            "Grocery", "Bread & Bakery", "Beer & Wine", "Rice & Cereal", "Other Foods"
        ]
    },
    { name: "Cars and Vehicles" },
    { name: "Phones & Tablets" },
    { name: "Computers & Accessories" },
    { name: "Electronics & Appliances" },
    { name: "House & Land" },
    { name: "Jobs" },
    { name: "Services" },
    {
        name: "Fashion & Beauty",
        subcategories: [
            "Women's Fashion", "Men's Fashion", "Baby & Kids",
            "Travel & Luggage", "Fashion Accessories", "Beauty & Healthcare Products"
        ]
    },
    { name: "Furniture & Decor" },
    { name: "Books, Sports & hobbies" },
    { name: "Pets" }
];

export const seedCategories = async () => {
    try {
        console.log("🌱 Seeding categories...");

        // Sync database first to ensure parentId exists
        await Connect.sync({ alter: true });

        for (const catData of categories) {
            // Find or Create Parent
            const [parent] = await Category.findOrCreate({
                where: { name: catData.name },
                defaults: { description: `Category for ${catData.name}` }
            });

            if (catData.subcategories) {
                for (const subName of catData.subcategories) {
                    await Category.findOrCreate({
                        where: { name: subName, parentId: parent.id },
                        defaults: { description: `Subcategory ${subName} under ${catData.name}` }
                    });
                }
            }
        }

        console.log("✅ Categories seeded successfully!");
    } catch (err) {
        console.error("❌ Seeding failed:", err);
    }
};

// If running directly
seedCategories().then(() => {
    console.log("Seeding process completed.");
    setTimeout(() => process.exit(0), 1000);
});
