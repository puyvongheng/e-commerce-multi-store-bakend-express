import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import {
    getFavorites,
    addToFavorites,
    removeFromFavorites
} from '../../../controllers/shop/FavoriteController.js';

const router = express.Router();

// Apply requireLogin to all favorites routes
router.use(requireLogin);

router.get("/", getFavorites);
router.post("/add", addToFavorites);
router.post("/remove/:productId", removeFromFavorites);

export default router;
