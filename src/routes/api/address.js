import express from "express";
import { Address } from "../../models/Address.js";

const router = express.Router();

// Get all addresses for a user
router.get("/user/:userId", async (req, res) => {
    try {
        const addresses = await Address.findAll({
            where: { userId: req.params.userId },
            order: [['isDefault', 'DESC'], ['createdAt', 'DESC']]
        });
        res.json({ success: true, data: addresses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Add new address
router.post("/add", async (req, res) => {
    try {
        const { userId, isDefault } = req.body;

        // If this is set as default, unset other defaults for this user
        if (isDefault) {
            await Address.update({ isDefault: false }, { where: { userId } });
        }

        const address = await Address.create(req.body);
        res.json({ success: true, data: address });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update address
router.put("/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, isDefault } = req.body;

        if (isDefault) {
            await Address.update({ isDefault: false }, { where: { userId } });
        }

        await Address.update(req.body, { where: { id } });
        const updatedAddress = await Address.findByPk(id);
        res.json({ success: true, data: updatedAddress });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete address
router.delete("/delete/:id", async (req, res) => {
    try {
        await Address.destroy({ where: { id: req.params.id } });
        res.json({ success: true, message: "Address deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
