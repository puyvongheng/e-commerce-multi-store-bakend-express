import { Store } from "../../models/Store.js";
import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js";

export const getStoreProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const offset = (page - 1) * limit;

        const store = await Store.findByPk(id);
        if (!store) return res.redirect("/shop");

        const { rows: products, count } = await Product.findAndCountAll({
            where: { storeId: id, status: 'active' },
            include: [Category, Store],
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        res.render("shop/stores/store", {
            layout: "layouts/shopping",
            title: store.name,
            store,
            products,
            currentPage: page,
            totalPages: Math.ceil(count / limit)
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};
