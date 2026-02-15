import express from "express";
import { requireLogin } from "../../../middleware/auth.js";
import {
    generateTopUpQR,
    checkTopUpStatus,
} from '../../../controllers/user_wallet.js';
const router = express.Router();
router.use(requireLogin);
router.post("/topup/generate", generateTopUpQR);
router.get("/topup/status/:md5", checkTopUpStatus);
export default router;
