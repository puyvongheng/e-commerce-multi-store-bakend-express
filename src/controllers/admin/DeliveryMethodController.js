import { DeliveryMethod } from "../../models/DeliveryMethod.js";

// GET all delivery methods
export const getDeliveryMethods = async (req, res) => {
    try {
        let methods = await DeliveryMethod.findAll();

        // Seed default methods if empty
        if (methods.length === 0) {
            const defaults = [
                { name: 'Standard Delivery', multiplier: 1.0, description: 'Normal shipping speed (3-5 days)' },
                { name: 'Express Delivery', multiplier: 1.5, description: 'Fast shipping (1-2 days)' },
                { name: 'Same Day Delivery', multiplier: 2.0, description: 'Delivered within 24 hours' }
            ];
            await DeliveryMethod.bulkCreate(defaults);
            methods = await DeliveryMethod.findAll();
        }

        res.render("admin/delivery_methods/index", {
            title: "Delivery Methods",
            methods
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// Create new delivery method
export const createDeliveryMethod = async (req, res) => {
    try {
        const { name, multiplier, description } = req.body;
        await DeliveryMethod.create({ name, multiplier, description });
        res.json({ success: true, message: "Delivery method created successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Update delivery method
export const updateDeliveryMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, multiplier, description } = req.body;
        const method = await DeliveryMethod.findByPk(id);
        if (!method) return res.status(404).json({ success: false, message: "Method not found" });

        await method.update({ name, multiplier, description });
        res.json({ success: true, message: "Delivery method updated successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Delete delivery method
export const deleteDeliveryMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const method = await DeliveryMethod.findByPk(id);
        if (!method) return res.status(404).json({ success: false, message: "Method not found" });

        await method.destroy();
        res.json({ success: true, message: "Delivery method deleted successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
