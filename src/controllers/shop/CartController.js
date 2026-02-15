import { Cart, CartItem } from "../../models/Cart.js";
import { Product } from "../../models/Product.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { Address } from "../../models/Address.js";
import { PaymentMethod } from "../../models/PaymentMethod.js";
import { UserWallet } from "../../models/UserWallet.js";
import { Attribute } from "../../models/Attribute.js";
import { AttributeOption } from "../../models/AttributeOption.js";

// View Cart
export const getCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const cart = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                include: [
                    Product,
                    {
                        model: ProductVariant,
                        as: 'productVariant',
                        include: [{
                            model: AttributeOption,
                            include: [Attribute]
                        }]
                    }
                ]
            }
        });

        const addresses = await Address.findAll({
            where: { userId },
            order: [['isDefault', 'DESC']]
        });

        const paymentMethods = await PaymentMethod.findAll({
            where: { isActive: true }
        });

        const wallet = await UserWallet.findOne({ where: { userId } }) || { balance: 0 };

        res.render("shop/Cart/index", {
            layout: "layouts/shopping",
            title: "My Shopping Cart",
            cart: cart || { cartItems: [] },
            addresses,
            paymentMethods,
            wallet
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

export const addToCart = async (req, res) => {
    try {
        if (!req.session?.user) {
            return res.status(401).json({ success: false, message: "Please login to add to cart" });
        }

        const productId = parseInt(req.body.productId, 10);
        const quantity = parseInt(req.body.quantity, 10);
        const productVariantId = req.body.productVariantId ? parseInt(req.body.productVariantId, 10) : null;

        if (!productId || quantity <= 0) {
            return res.status(400).json({ success: false, message: "Invalid product or quantity" });
        }

        const userId = req.session.user.id;
        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        let cart = await Cart.findOne({ where: { userId } });
        if (!cart) {
            cart = await Cart.create({ userId });
        }

        const [item, created] = await CartItem.findOrCreate({
            where: { cartId: cart.id, productId, productVariantId },
            defaults: { quantity }
        });

        if (!created) {
            await item.increment("quantity", { by: quantity });
        }

        return res.json({ success: true, message: "Added to cart" });
    } catch (err) {
        console.error("AddToCart Error:", err);
        return res.status(500).json({ success: false, message: "Failed to add to cart" });
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        const userId = req.session.user.id;

        const cart = await Cart.findOne({ where: { userId } });
        if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

        const item = await CartItem.findOne({ where: { id, cartId: cart.id } });
        if (!item) return res.status(404).json({ success: false, message: "Item not found" });

        if (quantity <= 0) {
            await item.destroy();
        } else {
            await item.update({ quantity });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const removeCartItem = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.session.user.id;

        const cart = await Cart.findOne({ where: { userId } });
        if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

        await CartItem.destroy({ where: { id, cartId: cart.id } });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
