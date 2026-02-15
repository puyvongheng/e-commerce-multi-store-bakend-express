import { Store } from "../models/Store.js";
import { Category } from "../models/Category.js";
import { Attribute, AttributeOption } from "../models/Attribute.js";
import { CategoryAttribute } from "../models/CategoryAttribute.js";
import Connect from "../config/database.js";

export const seedSuperApp = async () => {
    try {
        console.log("🚀 Starting Super App Seeding...");
        await Connect.sync({ alter: true });

        // 1. Create Stores
        console.log("🏬 Seeding Stores...");
        const [fashionStore] = await Store.findOrCreate({
            where: { name: "Heng's Fashion" },
            defaults: { description: "Premium Cambodian Fashion", businessType: "Fashion" }
        });
        const [furnitureStore] = await Store.findOrCreate({
            where: { name: "Vong's Furniture" },
            defaults: { description: "High-quality wooden furniture", businessType: "Furniture" }
        });

        // 2. Create Attributes
        console.log("⚙️ Seeding Attributes...");
        const attributes = [
            { name: "Brand", options: ["ZARA", "Nike", "Adidas", "Local Brand"] },
            { name: "Size", options: ["S", "M", "L", "XL", "XXL"] },
            { name: "Color", options: ["Black", "White", "Red", "Blue", "Gold"] },
            { name: "Material", options: ["Cotton", "Silk", "Jeans", "Solid Wood", "Stainless Steel"] },
            { name: "Gender", options: ["Men", "Women", "Unisex", "Kids"] },
            { name: "Dimensions", options: ["Compact", "Standard", "Large", "Custom"] },
            { name: "Weight", options: ["Light", "Medium", "Heavy"] },
            { name: "Shape", options: ["Round", "Square", "Rectangular", "L-Shape"] },
            { name: "Assembly", options: ["Ready-made", "Requires Assembly"] }
        ];

        const attributeMap = {};
        for (const attr of attributes) {
            const [attribute] = await Attribute.findOrCreate({ where: { name: attr.name } });
            attributeMap[attr.name] = attribute;

            for (const opt of attr.options) {
                await AttributeOption.findOrCreate({
                    where: { attributeId: attribute.id, value: opt }
                });
            }
        }

        // 3. Map Attributes to Categories
        console.log("🗺️ Mapping Attributes to Categories...");
        const fashionCat = await Category.findOne({ where: { name: "Fashion & Beauty" } });
        const furnitureCat = await Category.findOne({ where: { name: "Furniture & Decor" } });

        if (fashionCat) {
            const fashionAttrs = ["Brand", "Size", "Color", "Material", "Gender"];
            for (const name of fashionAttrs) {
                await CategoryAttribute.findOrCreate({
                    where: { categoryId: fashionCat.id, attributeId: attributeMap[name].id }
                });
            }
        }

        if (furnitureCat) {
            const furnitureAttrs = ["Material", "Dimensions", "Weight", "Color", "Shape", "Assembly"];
            for (const name of furnitureAttrs) {
                await CategoryAttribute.findOrCreate({
                    where: { categoryId: furnitureCat.id, attributeId: attributeMap[name].id }
                });
            }
        }

        console.log("✅ Super App Seeding Completed!");
    } catch (err) {
        console.error("❌ Seeding failed:", err);
    }
};

seedSuperApp().then(() => {
    console.log("Process finished.");
    setTimeout(() => process.exit(0), 1000);
});
