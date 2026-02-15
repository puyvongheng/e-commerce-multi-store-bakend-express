import express from "express";
import { User } from "../../models/User.js";
import bcrypt from "bcrypt";

const router = express.Router();

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        const userData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            coins: user.coins
        };

        if (req.session) {
            req.session.user = userData;
        }

        res.json({ success: true, user: userData });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const exists = await User.findOne({ where: { email } });
        if (exists) {
            return res.status(400).json({ success: false, message: "Email already exists" });
        }

        const user = await User.create({ name, email, password });
        res.status(201).json({ success: true, message: "User created", userId: user.id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
