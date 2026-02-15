import { UserWallet } from "../models/UserWallet.js";
import { WalletTransaction } from "../models/WalletTransaction.js";
import { KHQR } from "../services/payment/khqr/khqr.js";
import { User } from "../models/User.js";

const khqr = new KHQR(process.env.BAKONG_TOKEN || "DEBUG_MODE_TOKEN");

/**
 * Generate KHQR for Top Up
 */
export const generateTopUpQR = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, message: "Invalid amount" });
        }

        const qrString = khqr.create_qr(
            "heng_puyvong2@aclb", // Business account
            "LazMarket Wallet",
            "Phnom Penh",
            amount,
            "USD",
            "Wallet Topup",
            "85569717070",
            `TOPUP-${Date.now()}`,
            "TL01",
            false
        );

        const md5 = khqr.generate_md5(qrString);

        // Create a pending transaction
        await WalletTransaction.create({
            userId,
            amount,
            type: 'topup',
            status: 'pending',
            referenceId: md5,
            description: `Wallet top-up of $${amount}`
        });

        res.json({
            success: true,
            qrString,
            md5,
            amount
        });
    } catch (err) {
        console.error("TopUp QR Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Check Top Up status and update balance if PAID
 */
export const checkTopUpStatus = async (req, res) => {
    try {
        const { md5 } = req.params;
        const userId = req.session.user.id;

        // Find the pending transaction
        const transaction = await WalletTransaction.findOne({
            where: { referenceId: md5, userId, status: 'pending' }
        });

        if (!transaction) {
            return res.status(404).json({ success: false, message: "Transaction not found" });
        }

        // Deep check with Bakong (if not in debug mode)
        let status = "UNPAID";
        if (khqr.bakongToken === "DEBUG_MODE_TOKEN") {
            // For testing: simulate successful payment if user sends a special flag or just wait
            // In real world, we check Bakong API.
            // Let's keep it UNPAID for now to not give free money in debug mode unless explicitly told.
            status = "UNPAID";
        } else {
            status = await khqr.check_payment(md5);
        }

        if (status === 'PAID') {
            // 1. Update Transaction
            await transaction.update({ status: 'completed' });

            // 2. Update Wallet Balance
            let wallet = await UserWallet.findOne({ where: { userId } });
            if (!wallet) {
                wallet = await UserWallet.create({ userId, balance: 0 });
            }

            const newBalance = parseFloat(wallet.balance) + parseFloat(transaction.amount);
            await wallet.update({ balance: newBalance });

            return res.json({ success: true, status: 'PAID', newBalance });
        }

        res.json({ success: true, status });
    } catch (err) {
        console.error("CheckStatus Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Get Wallet Balance and Transactions
 */
export const getWalletData = async (req, res) => {
    try {
        const userId = req.session.user.id;
        let wallet = await UserWallet.findOne({ where: { userId } });
        if (!wallet) {
            wallet = await UserWallet.create({ userId, balance: 0 });
        }

        const transactions = await WalletTransaction.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']],
            limit: 20
        });

        res.json({
            success: true,
            balance: wallet.balance,
            transactions
        });
    } catch (err) {
        console.error("GetWalletData Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};
