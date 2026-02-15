import { Address } from "../models/Address.js";

export const getAddresses = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const addresses = await Address.findAll({
            where: { userId },
            order: [['isDefault', 'DESC'], ['createdAt', 'DESC']]
        });

        res.render("shop/user/Addresses", {
            layout: "layouts/shopping",
            title: "Manage Locations",
            addresses
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const addAddress = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { type, fullName, phone, addressLine1, city, postalCode, country, isDefault } = req.body;

        // If this is set as default, unset others first
        if (isDefault) {
            await Address.update({ isDefault: false }, { where: { userId } });
        }

        const address = await Address.create({
            userId,
            type,
            fullName: fullName || req.session.user.name,
            phone: phone || req.session.user.phone || 'N/A',
            addressLine1,
            city,
            postalCode,
            country: country || 'Cambodia',
            isDefault: isDefault || false
        });

        res.json({ success: true, message: "Address added successfully", address });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updateAddress = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { id } = req.params;
        const { type, fullName, phone, addressLine1, city, postalCode, country, isDefault } = req.body;

        const address = await Address.findOne({ where: { id, userId } });
        if (!address) {
            return res.status(404).json({ success: false, message: "Address not found" });
        }

        if (isDefault && !address.isDefault) {
            await Address.update({ isDefault: false }, { where: { userId } });
        }
        await address.update({
            type,
            fullName,
            phone,
            addressLine1,
            city,
            postalCode,
            country,
            isDefault
        });
        res.json({ success: true, message: "Address updated successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};




export const deleteAddress = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { id } = req.params;

        const result = await Address.destroy({ where: { id, userId } });
        if (result) {
            res.json({ success: true, message: "Address deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "Address not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const setDefaultAddress = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { id } = req.params;

        await Address.update({ isDefault: false }, { where: { userId } });
        const result = await Address.update({ isDefault: true }, { where: { id, userId } });

        if (result[0] > 0) {
            res.json({ success: true, message: "Default address updated" });
        } else {
            res.status(404).json({ success: false, message: "Address not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
