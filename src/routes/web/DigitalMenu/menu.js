import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import { getDigitalMenu } from '../../../controllers/digitalMenu.js';
import {
    index,
    store,
    update,
    destroy
} from "../../../controllers/admin/TableController.js";


const router = express.Router();

// Digital Menu Route
router.get("/menu", getDigitalMenu);

// Table Management Routes
router.get("/menu/table", requireLogin, index);
router.post("/menu/table", requireLogin, store);
router.put("/menu/table/:id", requireLogin, update);
router.delete("/menu/table/:id", requireLogin, destroy);

export default router;
