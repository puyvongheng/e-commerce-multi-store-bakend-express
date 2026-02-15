import { PaymentMethod } from "../../models/PaymentMethod.js";

// GET all payment methods for admin
export const getPaymentSettings = async (req, res) => {
    try {
        const methods = await PaymentMethod.findAll();

        // Seed if empty
        if (methods.length === 0) {
            const defaults = [
                { name: 'Cash on Delivery', code: 'cash', icon: 'fas fa-money-bill-wave' },
                { name: 'ABA Bank Transfer', code: 'bank_transfer', icon: 'fas fa-university' },
                { name: 'Digital Wallet (Wing/Pi Pay)', code: 'digital_wallet', icon: 'fas fa-wallet' },
                { name: 'Credit / Debit Card', code: 'card', icon: 'fas fa-credit-card' }
            ];
            await PaymentMethod.bulkCreate(defaults);
            return res.redirect('/admin/payments');
        }

        res.render("admin/payments/index", {
            title: "Payment Methods",
            methods
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};



// Toggle method status
export const togglePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const method = await PaymentMethod.findByPk(id);
        if (!method) return res.status(404).json({ success: false, message: "Method not found" });

        await method.update({ isActive: !method.isActive });
        res.json({ success: true, isActive: method.isActive });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Update name/icon (optional enhancement)
export const updatePaymentMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, icon } = req.body;
        const method = await PaymentMethod.findByPk(id);
        if (!method) return res.status(404).json({ success: false, message: "Method not found" });
        await method.update({ name, icon });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
