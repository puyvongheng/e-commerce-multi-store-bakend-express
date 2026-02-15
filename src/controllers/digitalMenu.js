import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { ProductVariant } from "../models/ProductVariant.js";
import { Attribute } from "../models/Attribute.js";
import { AttributeOption } from "../models/AttributeOption.js";
import { Table } from "../models/Table.js";
import { Store } from "../models/Store.js";

/**
 * Digital Menu Controller
 * Handles the digital menu page with table selection and product display
 */
export const getDigitalMenu = async (req, res) => {
    try {
        let { store } = req.query;
        const user = req.session?.user || null;

        // If user is logged in and no store parameter is provided, use their store
        if (user && !store) {
            const userStore = await Store.findOne({ where: { userId: user.id } });
            if (userStore) {
                store = userStore.id;
            }
        }

        // Build where clause for products
        const productWhereClause = {};
        if (store) productWhereClause.storeId = store;

        // Fetch products with their categories and variants
        const products = await Product.findAll({
            where: productWhereClause,
            include: [
                {
                    model: Category,
                    attributes: ['id', 'name']
                },
                {
                    model: ProductVariant,
                    include: [{
                        model: AttributeOption,
                        include: [Attribute]
                    }]
                }
            ]
        });

        // Fetch all categories
        const categories = await Category.findAll();

        // Fetch active tables for the store
        const tableWhereClause = { isActive: true };
        if (store) tableWhereClause.storeId = store;

        const tables = await Table.findAll({
            where: tableWhereClause,
            order: [['tableNumber', 'ASC']]
        });

        // Fetch store information if store ID is available
        let storeInfo = null;
        if (store) {
            storeInfo = await Store.findByPk(store);
        }

        // Transform products for frontend
        const menuItems = products.map(p => ({
            id: p.id,
            name: p.name,
            category: p.category ? p.category.name.toLowerCase() : 'other',
            categoryId: p.categoryId,
            price: parseFloat(p.price),
            image: p.image || 'https://via.placeholder.com/400x300?text=No+Image',
            description: p.shortDescription || p.description || '',
            variants: p.variants || [],
            productVariants: p.productVariants || []
        }));
        

        // Render the digital menu page
        res.render("DigitalMenu/Index", {
            title: storeInfo ? `${storeInfo.name} - Digital Menu` : "Digital Menu",
            layout: "layouts/DigitalMenu/layout",
            appName: process.env.APP_NAME || "Restaurant",
            user: user, // Pass user authentication status
            menuItems,
            categories,
            tables,
            currentStore: store || null, // Pass current store ID to view
            storeInfo: storeInfo // Pass store information to view
        });
    } catch (error) {
        console.error("Error fetching digital menu:", error);
        res.status(500).render("error", {
            title: "Error",
            message: "Failed to load digital menu",
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }
};

/**
 * Table Management Page Controller
 * Handles the table management interface (admin only)
 */


export const getTableManagement = (req, res) => {
    try {
        const user = req.session?.user || null;
        

        res.render("DigitalMenu/TableManagement", {
            title: "Table Management",
            layout: "layouts/DigitalMenu/layout",
            appName: process.env.APP_NAME || "Restaurant",
            user: user
        });
    } catch (error) {
        console.error("Error loading table management:", error);
        res.status(500).render("error", {
            title: "Error",
            message: "Failed to load table management",
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }


};

