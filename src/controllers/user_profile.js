import { User } from "../models/User.js";
import { Address } from "../models/Address.js";
import { Order } from "../models/Order.js";
import { Store } from "../models/Store.js";
import { Cart, CartItem } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { UserWallet } from "../models/UserWallet.js";

// Profile Management
export const getProfile = async (req, res) => {
    try {
        const userId = req.session.user.id;

        // Fetch fresh user data including wallet
        const user = await User.findByPk(userId, {
            include: [{ model: UserWallet }]
        });

        // If user has no wallet, create one
        if (user && !user.user_wallet) {
            await UserWallet.create({ userId });
            // Re-fetch or manually attach if needed, but the next page load will have it.
            // For now, let's just make sure it exists.
        }

        // Fetch addresses
        const addresses = await Address.findAll({
            where: { userId },
            order: [['isDefault', 'DESC']]
        });

        // Fetch recent orders for summary
        const orders = await Order.findAll({
            where: { userId },
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [{ model: Store }] // Include Store details
        });

        // Fetch User's shop if they are a vendor
        const shop = await Store.findOne({ where: { userId } });

        // Fetch Cart items for summary
        const cart = await Cart.findOne({
            where: { userId },
            include: [{
                model: CartItem,
                include: [{ model: Product }]
            }]
        });

        res.render("shop/user/Profile", {
            layout: "layouts/shopping",
            title: "My Profile",
            user,
            addresses,
            orders,
            shop,
            cart,
            wallet: user.user_wallet || { balance: 0 }
        });
    } catch (err) {
        console.error("Profile Error:", err);
        res.status(500).send(err.message);
    }
};
