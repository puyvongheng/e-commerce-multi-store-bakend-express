import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { CategoryAttribute } from "../../models/CategoryAttribute.js";
import { Category } from "../../models/Category.js";

// GET all attributes and their options
export const getAttributes = async (req, res) => {
    try {
        const attributes = await Attribute.findAll({
            include: [
                { model: AttributeOption },
                { model: Category, through: { attributes: [] } }
            ]
        });
        const categories = await Category.findAll();
        res.render("admin/attributes/index", {
            title: "Attribute Management",
            attributes,
            categories
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// GET attributes for a specific category (API)
export const getAttributesByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const attributes = await Attribute.findAll({
            include: [
                {
                    model: Category,
                    where: { id: categoryId },
                    through: { attributes: [] }
                },
                { model: AttributeOption }
            ]
        });
        res.json({ success: true, data: attributes });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Link attribute to category
export const linkAttributeToCategory = async (req, res) => {
    try {
        const { attributeId, categoryId } = req.body;
        await CategoryAttribute.findOrCreate({
            where: { attributeId, categoryId }
        });
        res.json({ success: true, message: "Attribute linked to category" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Unlink attribute from category
export const unlinkAttributeFromCategory = async (req, res) => {
    try {
        const { attributeId, categoryId } = req.body;
        await CategoryAttribute.destroy({
            where: { attributeId, categoryId }
        });
        res.json({ success: true, message: "Attribute unlinked from category" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Create attribute
export const createAttribute = async (req, res) => {
    try {
        const { name } = req.body;
        await Attribute.create({ name });
        res.json({ success: true, message: "Attribute created" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Update attribute
export const updateAttribute = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        await Attribute.update({ name }, { where: { id } });
        res.json({ success: true, message: "Attribute updated" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Delete attribute
export const deleteAttribute = async (req, res) => {
    try {
        const { id } = req.params;
        await Attribute.destroy({ where: { id } });
        res.json({ success: true, message: "Attribute deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- OPTIONS ---

// Add option to attribute
export const createAttributeOption = async (req, res) => {
    try {
        const { attributeId, value } = req.body;
        await AttributeOption.create({ attributeId, value });
        res.json({ success: true, message: "Option added" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Update option
export const updateAttributeOption = async (req, res) => {
    try {
        const { id } = req.params;
        const { value } = req.body;
        await AttributeOption.update({ value }, { where: { id } });
        res.json({ success: true, message: "Option updated" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Delete option
export const deleteAttributeOption = async (req, res) => {
    try {
        const { id } = req.params;
        await AttributeOption.destroy({ where: { id } });
        res.json({ success: true, message: "Option deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
