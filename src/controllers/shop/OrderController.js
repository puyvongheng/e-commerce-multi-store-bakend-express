import { Order } from "../../models/Order.js";
import { OrderItem } from "../../models/OrderItem.js";
import { Product } from "../../models/Product.js";
import { Store } from "../../models/Store.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { Attribute } from "../../models/Attribute.js";


// View Orders (My Orders)
export const getMyOrders = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const currentStatus = req.query.status || 'all';

        const where = { userId };
        if (currentStatus !== 'all') {
            where.status = currentStatus;
        }

        const orders = await Order.findAll({
            where,
            include: [
                {
                    model: OrderItem, include: [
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
                },
                { model: Store }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.render("shop/user/Orders", {
            layout: "layouts/shopping",
            title: "Order History",
            orders,
            currentStatus
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};
