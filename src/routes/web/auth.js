import express from "express";
import { LoginPage, Login, RegisterPage, Register, Logout } from '../../controllers/auth.js';

const router = express.Router();

// ==========================================
// AUTH ROUTES
// ==========================================
router.get("/login", LoginPage);
router.post("/login", Login);
router.get("/register", RegisterPage);
router.post("/register", Register);
router.get("/logout", Logout);

export default router;
