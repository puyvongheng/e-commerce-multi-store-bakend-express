import { Op } from "sequelize";
import { User } from "../../models/User.js";
import { Store } from "../../models/Store.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcrypt";

// Multer Config for Avatar
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads/avatars';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

export const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 2 } // 2MB
});

// 1. List Users
export const Users = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const { search, role, status, sort, order } = req.query;

        // Where Clause
        const whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
                { phone: { [Op.like]: `%${search}%` } }
            ];
        }

        if (role && role !== 'all') {
            whereClause.role = role;
        }

        if (status && status !== 'all') {
            if (status === 'active') whereClause.isActive = true;
            if (status === 'inactive') whereClause.isActive = false;
        }

        // Order Clause
        let orderClause = [['id', 'DESC']];
        if (sort) {
            const direction = (order && order.toLowerCase() === 'asc') ? 'ASC' : 'DESC';
            orderClause = [[sort, direction]];
        }

        const { count, rows: users } = await User.findAndCountAll({
            where: whereClause,
            include: [{ model: Store }],
            order: orderClause,
            limit,
            offset
        });

        res.render("admin/users/Index", {
            title: "User Management",
            users,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            totalUsers: count,
            query: req.query, // pass all query params for UI state
            csrfToken: req.csrfToken()
        });
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
};

// 2. Create User
export const CreateUser = async (req, res) => {
    try {
        const { name, email, password, phone, role, isActive } = req.body;
        const avatar = req.file ? req.file.filename : null;

        const user = await User.create({
            name,
            email,
            password,
            phone,
            role,
            avatar,
            isActive: isActive === 'on' || isActive === true
        });

        res.json({ success: true, message: "User created successfully!", data: user });
    } catch (err) {
        console.error("CreateUser Error:", err);
        res.status(500).json({ success: false, message: "Failed to create user: " + err.message });
    }
};

// 3. Edit User
export const EditUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, phone, role, isActive } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        let avatar = user.avatar;
        if (req.file) {
            avatar = req.file.filename;
            if (user.avatar) {
                const oldPath = path.join('./public/uploads/avatars', user.avatar);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        }

        const updateData = {
            name,
            email,
            phone,
            role,
            avatar
        };

        if (isActive !== undefined) {
            updateData.isActive = isActive === 'on' || isActive === true || isActive === 'true';
        }

        if (password && password.trim() !== "") {
            updateData.password = password;
        }

        await user.update(updateData);

        res.json({ success: true, message: "User updated successfully!" });
    } catch (err) {
        console.error("EditUser Error:", err);
        res.status(500).json({ success: false, message: "Failed to update user: " + err.message });
    }
};

// 4. Delete User
export const DeleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.avatar) {
            const imagePath = path.join('./public/uploads/avatars', user.avatar);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await user.destroy();

        res.json({ success: true, message: "User deleted successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to delete user", error: err.message });
    }
};
