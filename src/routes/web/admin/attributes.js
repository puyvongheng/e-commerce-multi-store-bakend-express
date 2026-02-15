import express from "express";
import {
    getAttributes,
    createAttribute,
    updateAttribute,
    deleteAttribute,
    createAttributeOption,
    updateAttributeOption,
    deleteAttributeOption,
    getAttributesByCategory,
    linkAttributeToCategory,
    unlinkAttributeFromCategory
} from "../../../controllers/admin/AttributeController.js";

const router = express.Router();

router.get("/", getAttributes);
router.post("/create", createAttribute);
router.post("/edit/:id", updateAttribute);
router.post("/delete/:id", deleteAttribute);

// Options
router.post("/options/create", createAttributeOption);
router.post("/options/edit/:id", updateAttributeOption);
router.post("/options/delete/:id", deleteAttributeOption);

// Category associations
router.get("/category/:categoryId", getAttributesByCategory);
router.post("/link-category", linkAttributeToCategory);
router.post("/unlink-category", unlinkAttributeFromCategory);

export default router;
