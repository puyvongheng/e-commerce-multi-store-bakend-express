import express from "express";
import { KHQR } from "../../services/payment/khqr/khqr.js";
import { requireLogin } from "../../middleware/auth.js";
import {
    generateTopUpQR,
    checkTopUpStatus,
    getWalletData
} from "../../controllers/user_wallet.js";
import { PaymentMethod } from "../../models/PaymentMethod.js";


const khqr = new KHQR(process.env.BAKONG_TOKEN || "DEBUG_MODE_TOKEN");
const router = express.Router();

router.get("/methods", async (req, res) => {

    const methods = await PaymentMethod.findAll(
        {
            where: {
                isActive: true
            }
        }

    );

    // const methods = [
    //     { id: 'cod', name: 'Cash on Delivery', description: 'Pay when you receive', icon: 'money_off_rounded', color: 'green' },
    //     { id: 'aba', name: 'ABA PAY (KHQR)', description: 'Scan to pay instantly', icon: 'account_balance_rounded', color: 'blue' },
    //     { id: 'wing', name: 'Wing Money', description: 'Pay via Wing account', icon: 'wallet_rounded', color: 'lightGreen' },
    //     { id: 'card', name: 'Credit/Debit Card', description: 'Visa, Mastercard, etc.', icon: 'credit_card_rounded', color: 'orange' },
    // ];
    res.json({ success: true, data: methods });
});

// Wallet Routes
router.get("/wallet/balance", requireLogin, getWalletData);
router.post("/wallet/topup/generate", requireLogin, generateTopUpQR);
router.get("/wallet/topup/status/:md5", requireLogin, checkTopUpStatus);

router.post("/khqr/generate", async (req, res) => {
    try {
        const { amount, merchantName, currency = "USD" } = req.body;

        const qrString = khqr.create_qr(
            "heng_puyvong2@aclb", // Default receiver
            merchantName || "PUYVONG SHOP",
            "Phnom Penh",
            amount,
            currency,
            "LazMarket Store",
            "85569717070",
            `BILL-${Date.now()}`,
            "TL01",
            false
        );

        const md5 = khqr.generate_md5(qrString);

        res.json({
            success: true,
            qrString,
            md5,
            amount,
            currency
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.get("/khqr/status/:md5", async (req, res) => {
    try {
        const { md5 } = req.params;

        if (khqr.bakongToken === "DEBUG_MODE_TOKEN") {
            return res.json({ success: true, status: "UNPAID", message: "Debug Mode: Scanning..." });
        }

        const status = await khqr.check_payment(md5);
        res.json({ success: true, status });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;
