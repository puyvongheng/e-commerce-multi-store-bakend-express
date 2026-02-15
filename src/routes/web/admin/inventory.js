import express from "express";
// import { adjustStock } from "../../../controllers/admin/InventoryController.js";
import { getInventory, adjustStock } from "../../../controllers/admin/inventory/index.js";
import { getStockHistory } from "../../../controllers/admin/inventory/history.js";



const router = express.Router();

router.get("/", getInventory);
router.get("/history", getStockHistory);
router.post("/adjust", adjustStock);


router.get("/inventory", getInventory);
router.get("/inventory/history", getStockHistory);
router.post("/inventory/adjust", adjustStock);






export default router;
