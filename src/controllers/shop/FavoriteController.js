import { Favorite } from "../../models/Favorite.js";
import { Product } from "../../models/Product.js";

// View Favorites
export const getFavorites = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const favorites = await Favorite.findAll({
            where: { userId },
            include: [Product]
        });
        res.render("shop/user/Favorites", {
            layout: "layouts/shopping",
            title: "My Wishlist",
            favorites
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// Add to Favorites
export const addToFavorites = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.session.user.id;

        const [favorite, created] = await Favorite.findOrCreate({
            where: { userId, productId }
        });

        if (created) {
            res.json({ success: true, message: "Added to wishlist" });
        } else {
            res.json({ success: false, message: "Already in wishlist" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Remove from Favorites
export const removeFromFavorites = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.session.user.id;

        await Favorite.destroy({ where: { userId, productId } });
        res.json({ success: true, message: "Removed from wishlist" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
