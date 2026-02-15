import express from "express";
import { check, validationResult } from "express-validator";
import { Category } from "../../../models/Category.js"; // Import Model
import { Categories, CreateCategory, EditCategory, DeleteCategory, upload } from "../../../controllers/admin/category.js"; // Import Controller

const router = express.Router();

// --- Validation Logic (រៀបចំដាច់ដោយឡែកឱ្យស្អាត) ---
const validateCreateCategory = [
    check("name")
        .trim()
        .notEmpty().withMessage("Category name is required")
        .isLength({ min: 3 }).withMessage("Category name must be at least 3 characters")
        .custom(async (value) => {
            const exist = await Category.findOne({ where: { name: value } });
            if (exist) throw new Error("Category already exists");
            return true;
        }),
    check("description")
        .optional()
        .isLength({ max: 255 }).withMessage("Description is too long")
];

// Middleware ចាប់ Error
const handleValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({
            success: false,
            errors: errors.array()
        });
    }
    next();
};

// --- Routes ---
router.get("/", Categories);

router.post("/create",
    upload.single('image'),
    validateCreateCategory,
    handleValidation,
    CreateCategory
);

router.post("/edit/:id",
    upload.single('image'),
    EditCategory
);

router.post("/delete/:id", DeleteCategory);

export default router;