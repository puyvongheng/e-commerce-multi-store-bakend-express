import { Table } from "../../models/Table.js";
import { Store } from "../../models/Store.js";


export const index = async (req, res) => {
    try {


        const store = await Store.findOne({
            where: {
                userId: req.session.user.id,
                isActive: true
            }
        });

        if (!store) {
            // Redirect to store creation or show error page if store doesn't exist
            return res.render("DigitalMenu/TableManagement", {
                title: "Table Management",
                tables: [],
                store: null,
                user: req.session.user,
                error: "Store not found. Please create a store first."
            });
        }



        const tables = await Table.findAll({
            where: { storeId: store.id },
            order: [['tableNumber', 'ASC']]
        });


        res.render("DigitalMenu/TableManagement", {
            title: "Table Management",
            layout: "layouts/DigitalMenu/layout",
            appName: process.env.APP_NAME || "Restaurant",
            tables,
            store,
            user: req.session.user
        });

    } catch (error) {
        console.error("Error fetching tables:", error);
        res.status(500).render("DigitalMenu/TableManagement", {
            title: "Table Management",
            tables: [],
            store: null,
            user: req.session.user,
            error: "Failed to fetch tables"
        });
    }
};


// Create a new table
// Create a new table (Store)
export const store = async (req, res) => {
    try {
        const { tableNumber, tableName, capacity } = req.body;

        // Find or create store for the user
        let store = await Store.findOne({ where: { userId: req.session.user.id } });

        if (!store) {
            // Auto-create a default store for the user
            store = await Store.create({
                userId: req.session.user.id,
                name: `Store ${req.session.user.id}`,
                description: 'My Restaurant',
                isActive: true
            });
        }

        // Check for duplicate table number
        const existingTable = await Table.findOne({
            where: { storeId: store.id, tableNumber }
        });

        if (existingTable) {
            return res.status(400).json({
                success: false,
                message: `Table ${tableNumber} already exists`
            });
        }

        const table = await Table.create({
            tableNumber,
            tableName,
            capacity: capacity || 4,
            storeId: store.id
        });

        res.json({ success: true, table });
    } catch (error) {
        console.error("Error creating table:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to create table"
        });
    }
};



// Update a table
// Update a table (Update)
export const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { tableNumber, tableName, capacity, isActive } = req.body;

        const table = await Table.findByPk(id);
        if (!table) {
            return res.status(404).json({ success: false, message: "Table not found" });
        }

        await table.update({
            tableNumber: tableNumber || table.tableNumber,
            tableName: tableName !== undefined ? tableName : table.tableName,
            capacity: capacity || table.capacity,
            isActive: isActive !== undefined ? isActive : table.isActive
        });

        res.json({ success: true, table });
    } catch (error) {
        console.error("Error updating table:", error);
        res.status(500).json({ success: false, message: "Failed to update table" });
    }
};

// Delete a table
// Delete a table (Destroy)
export const destroy = async (req, res) => {
    try {
        const { id } = req.params;
        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({ success: false, message: "Table not found" });
        }

        await table.destroy();
        res.json({ success: true, message: "Table deleted successfully" });
    } catch (error) {
        console.error("Error deleting table:", error);
        res.status(500).json({ success: false, message: "Failed to delete table" });
    }
};
