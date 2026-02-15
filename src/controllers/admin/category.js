import { Category } from "../../models/Category.js";

import multer from "multer";
import path from "path";
import fs from "fs";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // បង្កើត folder 'public/uploads' បើមិនទាន់មាន
        const dir = './public/uploads/categories';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // ដាក់ឈ្មោះថ្មីកុំឱ្យជាន់គ្នា (Time + OriginalName)
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
export const upload = multer({ storage: storage });

//  =====================
// Index page  with data 
// =====================
// Index page with data
export const Categories = async (req, res) => {
    try {
        const categories = await Category.findAll({
            include: { model: Category, as: 'parent' },
            order: [['name', 'ASC']]
        });
        res.render("admin/categories/index", {
            title: "Categories",
            categories
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// CREATE CATEGORY (AXIOS JSON)
export const CreateCategory = async (req, res) => {
    try {
        const { name, parentId, imageUrl } = req.body;
        // Priority: File Upload -> External URL -> null
        let image = req.file ? req.file.filename : (imageUrl || null);

        const category = await Category.create({
            name,
            image,
            parentId: parentId ? parseInt(parentId) : null
        });

        res.json({
            success: true,
            message: "Category created successfully!",
            data: category
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to create category",
            error: err.message
        });
    }
};

// EDIT CATEGORY (AXIOS JSON)
export const EditCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, parentId, imageUrl } = req.body;

        const category = await Category.findByPk(id);
        if (!category) throw new Error("Category not found");

        let image = category.image;

        // If new file uploaded
        if (req.file) {
            image = req.file.filename;
            // Delete old image only if it's local
            if (category.image && !category.image.startsWith('http') && !category.image.startsWith('https')) {
                const oldPath = path.join('./public/uploads/categories', category.image);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        }
        // If no file but imageUrl provided (update to new external URL) 
        // Note: Logic allows replacing file with URL, but usually UI sends either file or keeps old. 
        // If user wants to "remove" image, they might send empty string? 
        // For now, let's assume if imageUrl is sent, they want to set it.
        else if (imageUrl) {
            image = imageUrl;
            // Delete old image only if it's local
            if (category.image && !category.image.startsWith('http') && !category.image.startsWith('https')) {
                const oldPath = path.join('./public/uploads/categories', category.image);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        }

        await Category.update({
            name,
            image,
            parentId: parentId ? parseInt(parentId) : null
        }, { where: { id } });

        return res.json({
            success: true,
            message: "Category updated successfully!"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Failed to update category",
            error: err.message
        });
    }
};

// DELETE CATEGORY (AXIOS JSON)
export const DeleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await Category.findByPk(id);

        if (category && category.image && !category.image.startsWith('http') && !category.image.startsWith('https')) {
            const imagePath = path.join('./public/uploads/categories', category.image);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await Category.destroy({ where: { id } });
        return res.json({
            success: true,
            message: "Category deleted successfully!"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Failed to delete category",
            error: err.message
        });
    }
};
