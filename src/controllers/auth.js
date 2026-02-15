import { User } from "../models/User.js";
import bcrypt from "bcrypt";

// --- VIEW PAGES ---
export const LoginPage = (req, res) => {
    res.render("auth/login", { title: "Login", layout: false, error: null });
};

export const RegisterPage = (req, res) => {
    res.render("auth/register", { title: "Create Account", layout: false, error: null });
};

// --- LOGIC ---
export const Register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // ឆែកមើលថាមាន Email ហ្នឹងហើយឬនៅ
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.render("auth/register", { title: "Register", layout: false, error: "Email already in use" });
        }

        await User.create({ name, email, password }); // password នឹងត្រូវ hash តាមរយៈ Hook ក្នុង Model
        res.redirect("/login");
    } catch (err) {
        res.render("auth/register", { title: "Register", layout: false, error: err.message });
    }
};



export const Login = async (req, res) => {
    const { email, password, remember } = req.body; // ចាប់យក remember ពី checkbox

    const user = await User.findOne({ where: { email } });
    if (!user) {
        return res.render("auth/login", {
            title: "Login",
            layout: false,
            error: "Invalid email or password"
        });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.render("auth/login", {
            title: "Login",
            layout: false,
            error: "Invalid email or password"
        });
    }

    // រក្សាទុកក្នុង Session
    req.session.user = {
        id: user.id,
        name: user.name,
        role: user.role
    };

    // --- Logic Remember Me ---
    if (remember) {
        // បើ User ចុច Remember Me ឱ្យ Session នេះរស់បាន 30 ថ្ងៃ
        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    } else {
        // បើមិនចុចទេ ឱ្យវារលត់ទៅវិញពេលបិទ Browser (Session Cookie)
        req.session.cookie.expires = false;
    }

    res.redirect(["admin", "seller"].includes(user.role) ? "/dashboard" : "/");
};





export const Logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
};