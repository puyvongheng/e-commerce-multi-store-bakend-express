import { Op } from "sequelize";
import { Store } from "../../models/Store.js";
import { User } from "../../models/User.js";
import { UserWallet } from "../../models/UserWallet.js";
import { Order } from "../../models/Order.js";
import { WalletTransaction } from "../../models/WalletTransaction.js";
import { DeliveryMethod } from "../../models/DeliveryMethod.js";
import { StoreDeliveryMethod } from "../../models/StoreDeliveryMethod.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads/stores';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

export const upload = multer({ storage: storage });

export const getStores = async (req, res) => {
    try {
        const stores = await Store.findAll({
            include: { model: User, attributes: ['id', 'name', 'email'] }
        });

        // Attach financial stats to each store
        const storesWithMetas = await Promise.all(stores.map(async (s) => {
            const storeData = s.toJSON();

            // Get wallet of the owner
            const wallet = await UserWallet.findOne({ where: { userId: s.userId } });
            storeData.walletBalance = wallet ? parseFloat(wallet.balance) : 0;

            // Get total earnings (paid orders)
            storeData.totalEarnings = await Order.sum('totalPrice', {
                where: { storeId: s.id, paymentStatus: 'paid' }
            }) || 0;

            return storeData;
        }));

        const users = await User.findAll({ attributes: ['id', 'name', 'email'] });
        res.render("admin/stores/index", {
            title: "Store Management",
            stores: storesWithMetas,
            users
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

export const createStore = async (req, res) => {
    try {
        const { name, description, address, businessType, userId, telegram, telegramBotToken, telegramGroupId, isVerified, lat, lng } = req.body;
        const logo = req.files['logo'] ? req.files['logo'][0].filename : null;
        const coverImage = req.files['coverImage'] ? req.files['coverImage'][0].filename : null;

        const store = await Store.create({
            name, description, address, businessType, userId, logo, coverImage, telegram, telegramBotToken, telegramGroupId, isVerified: isVerified === 'true', lat, lng
        });

        res.json({ success: true, message: "Store created successfully!", data: store });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const editStore = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, address, businessType, userId, isActive, telegram, telegramBotToken, telegramGroupId, isVerified, lat, lng } = req.body;
        const store = await Store.findByPk(id);

        if (!store) return res.status(404).json({ success: false, message: "Store not found" });

        let logo = store.logo;
        let coverImage = store.coverImage;

        if (req.files['logo']) {
            if (store.logo && fs.existsSync(`./public/uploads/stores/${store.logo}`)) fs.unlinkSync(`./public/uploads/stores/${store.logo}`);
            logo = req.files['logo'][0].filename;
        }
        if (req.files['coverImage']) {
            if (store.coverImage && fs.existsSync(`./public/uploads/stores/${store.coverImage}`)) fs.unlinkSync(`./public/uploads/stores/${store.coverImage}`);
            coverImage = req.files['coverImage'][0].filename;
        }

        await store.update({
            name, description, address, businessType, userId, logo, coverImage, isActive: isActive === 'true', telegram, telegramBotToken, telegramGroupId, isVerified: isVerified === 'true', lat, lng
        });

        res.json({ success: true, message: "Store updated successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const deleteStore = async (req, res) => {
    try {
        const { id } = req.params;
        const store = await Store.findByPk(id);
        if (store) {
            if (store.logo && fs.existsSync(`./public/uploads/stores/${store.logo}`)) fs.unlinkSync(`./public/uploads/stores/${store.logo}`);
            if (store.coverImage && fs.existsSync(`./public/uploads/stores/${store.coverImage}`)) fs.unlinkSync(`./public/uploads/stores/${store.coverImage}`);
            await store.destroy();
        }
        res.json({ success: true, message: "Store deleted successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getMyStore = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const store = await Store.findOne({
            where: { userId },
            include: { model: User, attributes: ['id', 'name', 'email'] }
        });

        let wallet = null;
        let totalEarnings = 0;
        let deliveryMethods = [];

        if (store) {
            wallet = await UserWallet.findOne({ where: { userId } });
            totalEarnings = await Order.sum('totalPrice', {
                where: {
                    storeId: store.id,
                    paymentStatus: 'paid'
                }
            }) || 0;

            // Fetch all global delivery methods
            const allMethods = await DeliveryMethod.findAll();
            // Fetch store's delivery method settings
            const storeSettings = await StoreDeliveryMethod.findAll({
                where: { storeId: store.id }
            });

            deliveryMethods = allMethods.map(m => {
                const setting = storeSettings.find(s => s.deliveryMethodId === m.id);
                return {
                    ...m.toJSON(),
                    isActive: setting ? setting.isActive : false,
                    price: setting ? parseFloat(setting.price) : 0
                };
            });
        }

        res.render("admin/MyStore", {
            layout: "layouts/admins/layout",
            title: "My Store",
            store,
            wallet,
            totalEarnings,
            deliveryMethods,
            currentPath: "/admin/my-store"
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

export const withdrawStoreFunds = async (req, res) => {
    try {
        const { storeId, amount, description } = req.body;
        const withdrawAmount = parseFloat(amount);

        if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
            return res.status(400).json({ success: false, message: "Invalid amount" });
        }

        const store = await Store.findByPk(storeId);
        if (!store) {
            return res.status(404).json({ success: false, message: "Store not found" });
        }

        const wallet = await UserWallet.findOne({ where: { userId: store.userId } });
        if (!wallet) {
            return res.status(404).json({ success: false, message: "User wallet not found" });
        }

        if (parseFloat(wallet.balance) < withdrawAmount) {
            return res.status(400).json({ success: false, message: "Insufficient balance" });
        }

        // Deduct from wallet
        await wallet.decrement('balance', { by: withdrawAmount });

        // Log transaction
        await WalletTransaction.create({
            userId: store.userId,
            storeId: store.id,
            amount: -withdrawAmount,
            type: 'transfer',
            status: 'completed',
            description: description || `Withdrawal from store: ${store.name}`,
            referenceId: `WD-${Date.now()}`
        });

        res.json({ success: true, message: "Withdrawal processed successfully" });
    } catch (err) {
        console.error("Withdrawal Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getStoreWithdrawalHistory = async (req, res) => {
    try {
        const { storeId } = req.params;
        const history = await WalletTransaction.findAll({
            where: {
                storeId,
                type: 'transfer',
                amount: { [Op.lt]: 0 } // Negative amounts are withdrawals
            },
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, history });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updateStoreDeliveryMethods = async (req, res) => {
    try {
        const { storeId, deliveryMethodId, isActive, price } = req.body;

        let setting = await StoreDeliveryMethod.findOne({
            where: { storeId, deliveryMethodId }
        });

        const updateData = {};
        if (isActive !== undefined) updateData.isActive = isActive;
        if (price !== undefined) updateData.price = price;

        if (setting) {
            await setting.update(updateData);
        } else {
            await StoreDeliveryMethod.create({
                storeId,
                deliveryMethodId,
                isActive: isActive ?? true,
                price: price ?? 0
            });
        }

        res.json({ success: true, message: "Delivery method updated" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
