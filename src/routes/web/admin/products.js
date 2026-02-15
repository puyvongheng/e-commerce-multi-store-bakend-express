import express from "express";
import { check, validationResult } from "express-validator";
import { Products, CreateProduct, EditProduct, DeleteProduct, upload, GetProductById, AIFormatDescription } from "../../../controllers/admin/product.js";

const router = express.Router();

const validateProduct = [
    check("name")
        .trim()
        .notEmpty().withMessage("Product name is required"),

    check("price")
        .optional({ checkFalsy: true })
        .isFloat({ min: 0 }).withMessage("Price must be a positive number"),

    check("qty")
        .optional({ checkFalsy: true })
        .isInt({ min: 0 }).withMessage("Quantity must be a positive integer"),

    check("categoryId")
        .notEmpty().withMessage("Please select a category")
];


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





router.get("/", Products);
router.get("/:id", GetProductById); // Added missing route

router.post("/create",
    upload.single('image'),
    validateProduct,
    handleValidation,
    CreateProduct

);

router.post("/edit/:id",
    upload.single('image'),
    EditProduct
);

router.post("/delete/:id", DeleteProduct);
router.post("/ai-format", AIFormatDescription);

export default router;