
import express from "express";
import { requireLogin } from "../../middleware/auth.js";
import { claimGameReward } from "../../controllers/game_controller.js";

const router = express.Router();

router.post("/claim-reward", requireLogin, claimGameReward);

export default router;
