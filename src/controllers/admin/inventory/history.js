import { Product } from "../../../models/Product.js";
import { StockLog } from "../../../models/StockLog.js";
import { User } from "../../../models/User.js";
import { ProductVariant } from "../../../models/ProductVariant.js";

import { Attribute } from "../../../models/Attribute.js";
import { AttributeOption } from "../../../models/AttributeOption.js";
import { Store } from "../../../models/Store.js";

// GET inventory history logs
export const getStockHistory = async (req, res) => {
    try {
        // Get user's store
        const userId = req.session.user.id;
        const userStore = await Store.findOne({ where: { userId } });

        if (!userStore) {
            return res.status(404).send("Store not found");
        }

        const logs = await StockLog.findAll({
            include: [
                {
                    model: Product,
                    attributes: ['name', 'image'],
                    where: { storeId: userStore.id },
                    required: true
                },
                {
                    model: ProductVariant,
                    include: [{
                        model: AttributeOption,
                        include: [Attribute]
                    }]
                },
                { model: User, attributes: ['name'] }
            ],
            order: [['createdAt', 'DESC']],
            limit: 100
        });
        res.render("admin/inventory/history", {
            title: "Stock Movement History",
            logs
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};
