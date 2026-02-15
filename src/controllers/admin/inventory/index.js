import { Op } from "sequelize";
import { Product } from "../../../models/Product.js";
import { ProductVariant } from "../../../models/ProductVariant.js";

import { Attribute } from "../../../models/Attribute.js";
import { AttributeOption } from "../../../models/AttributeOption.js";
import { Store } from "../../../models/Store.js";
import { StockLog } from "../../../models/StockLog.js";

// GET inventory dashboard / list
export const getInventory = async (req, res) => {
    try {
        const { search, filter, sort } = req.query;

        // Get user's store
        const userId = req.session.user.id;
        const userStore = await Store.findOne({ where: { userId } });

        if (!userStore) {
            return res.status(404).send("Store not found");
        }

        // Build where clause
        let productWhere = { storeId: userStore.id };

        if (search) {
            productWhere.name = { [Op.like]: `%${search}%` };
        }

        if (filter) {
            if (filter === 'depleted') {
                productWhere[Op.or] = [
                    { qty: { [Op.lte]: 0 } },
                    { '$productVariants.qty$': { [Op.lte]: 0 } }
                ];
            } else if (filter === 'low') {
                productWhere[Op.or] = [
                    { qty: { [Op.and]: [{ [Op.lt]: 10 }, { [Op.gt]: 0 }] } },
                    { '$productVariants.qty$': { [Op.and]: [{ [Op.lt]: 5 }, { [Op.gt]: 0 }] } } // Variants usually have lower thresholds
                ];
            } else if (filter === 'healthy') {
                productWhere[Op.or] = [
                    { qty: { [Op.gte]: 10 } },
                    { '$productVariants.qty$': { [Op.gte]: 5 } }
                ];
            } else if (filter === 'best_selling') {
                productWhere.salesCount = { [Op.gte]: 10 };
            }
        }

        // Build order clause
        let order = [['id', 'DESC']];
        if (sort) {
            switch (sort) {
                case 'id_desc': order = [['id', 'DESC']]; break;
                case 'qty_asc': order = [['qty', 'ASC']]; break;
                case 'qty_desc': order = [['qty', 'DESC']]; break;
                case 'sales_desc': order = [['salesCount', 'DESC']]; break;
                case 'name_asc': order = [['name', 'ASC']]; break;
            }
        }

        const products = await Product.findAll({
            where: productWhere,
            include: [
                {
                    model: ProductVariant,
                    include: [
                        {
                            model: AttributeOption,
                            include: [Attribute]
                        }
                    ]
                }
            ],
            order: order
        });

        res.render("admin/inventory/index", {
            title: "Inventory Management",
            products,
            query: req.query // Pass query back to maintain UI state
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// POST adjust stock
export const adjustStock = async (req, res) => {
    try {
        const { productId, productVariantId, quantity, type, reason } = req.body;
        const userId = req.session.user.id;


        console.log('📦 Adjust Stock Request:', {
            productId,
            productVariantId,
            quantity,
            type,
            reason,
            userId,
        });


        let target;
        if (productVariantId) {
            target = await ProductVariant.findByPk(productVariantId);
            if (!target) return res.status(404).json({ success: false, message: "Variant not found" });
        } else {
            target = await Product.findByPk(productId);
            if (!target) return res.status(404).json({ success: false, message: "Product not found" });
        }

        const oldStock = target.qty;
        const qtyChange = parseInt(quantity);
        let newStock;
        let logQuantity;

        console.log('📊 Current Stock:', oldStock);
        console.log('➕➖ Requested Change:', qtyChange, 'Type:', type);

        if (type === 'add') {
            newStock = oldStock + qtyChange;
            logQuantity = qtyChange;
        } else if (type === 'remove') {
            newStock = oldStock - qtyChange;
            logQuantity = -qtyChange;
        } else if (type === 'set') {
            newStock = qtyChange;
            logQuantity = newStock - oldStock;
        } else {
            console.error('🚫 Invalid adjustment type:', type);
            return res.status(400).json({ success: false, message: "Invalid adjustment type" });
        }

        if (newStock < 0) return res.status(400).json({ success: false, message: "Stock cannot be negative" });

        await target.update({ qty: newStock });
        console.log('✅ Stock updated in DB');

        await StockLog.create({
            productId,
            productVariantId: productVariantId || null,
            type: 'manual',
            oldStock,
            newStock,
            reason: reason || (type === 'set' ? 'Manual stock override' : `${type.toUpperCase()} stock adjustment`),
            userId
        });

        res.json({ success: true, newStock });
    } catch (err) {
        console.error('🔥 adjustStock error:', err);

        res.status(500).json({ success: false, message: err.message });
    }
};
