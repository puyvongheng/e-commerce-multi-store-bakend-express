import { Product } from "../../models/Product.js";
import { Category } from "../../models/Category.js";
import { Order } from "../../models/Order.js";
import { OrderItem } from "../../models/OrderItem.js";

import { User } from "../../models/User.js";
import { Store } from "../../models/Store.js";
import { Op } from "sequelize";
import Connect from "../../config/database.js";



export const Dashboard = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.redirect('/login');
        }
        const userId = req.session.user.id;
        const userStore = await Store.findOne({ where: { userId: userId } });

        if (!userStore) {
            return res.status(404).render("error", {
                title: "Store Not Found",
                message: "You don't have a store yet. Please contact administrator."
            });
        }
        const storeId = userStore.id;

        // --- 1. Store-Specific Database Data ---
        const [
            categoryCount,
            productCount,
            totalStock,
            lowStockCount,
            totalOrders,
            totalUsers,
            totalRevenue,
            statusCounts,
            recentOrders,
            weeklySales
        ] = await Promise.all([
            // Categories
            Category.count(),
            // Products
            Product.count({ where: { storeId: storeId } }),
            // Total stock
            Product.sum('qty', { where: { storeId: storeId } }),
            // Low stock
            Product.count({ where: { storeId: storeId, qty: { [Op.lt]: 5 } } }),
            // Total orders
            OrderItem.count({
                include: [{
                    model: Product,
                    where: { storeId: storeId },
                    attributes: []
                }],
                distinct: true,
                col: 'orderId'
            }),
            // Total customers
            User.count({ where: { role: 'customer' } }),
            // Total revenue
            Connect.query(`
                SELECT COALESCE(SUM(oi.subtotal), 0) as total
                FROM orderItems oi
                INNER JOIN products p ON oi.productId = p.id
                INNER JOIN orders o ON oi.orderId = o.id
                WHERE p.storeId = :storeId
                AND o.status IN ('delivered', 'shipped', 'processing')
            `, {
                replacements: { storeId },
                type: Connect.QueryTypes.SELECT
            }).then(result => parseFloat(result[0]?.total || 0)),

            // Order Status Counts - Fetch all at once for the store
            Connect.query(`
                SELECT o.status, COUNT(DISTINCT o.id) as count
                FROM orders o
                INNER JOIN orderItems oi ON o.id = oi.orderId
                INNER JOIN products p ON oi.productId = p.id
                WHERE p.storeId = :storeId
                GROUP BY o.status
            `, {
                replacements: { storeId },
                type: Connect.QueryTypes.SELECT
            }).then(results => {
                const counts = {
                    pending: 0,
                    processing: 0,
                    shipped: 0,
                    delivered: 0,
                    cancelled: 0,
                    refunded: 0
                };
                results.forEach(r => {
                    counts[r.status] = parseInt(r.count);
                });
                return counts;
            }),

            // Recent orders
            Connect.query(`
                SELECT DISTINCT o.*, u.id as userId, u.name as userName, u.email as userEmail
                FROM orders o
                INNER JOIN orderItems oi ON o.id = oi.orderId
                INNER JOIN products p ON oi.productId = p.id
                LEFT JOIN users u ON o.userId = u.id
                WHERE p.storeId = :storeId
                ORDER BY o.createdAt DESC
                LIMIT 5
            `, {
                replacements: { storeId },
                type: Connect.QueryTypes.SELECT
            }),

            // Weekly Sales Data for Chart
            Connect.query(`
                SELECT 
                    DATE(o.createdAt) as date,
                    COALESCE(SUM(oi.subtotal), 0) as total
                FROM orders o
                INNER JOIN orderItems oi ON o.id = oi.orderId
                INNER JOIN products p ON oi.productId = p.id
                WHERE p.storeId = :storeId
                AND o.status IN ('delivered', 'shipped', 'processing')
                AND o.createdAt >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
                GROUP BY DATE(o.createdAt)
                ORDER BY DATE(o.createdAt) ASC
            `, {
                replacements: { storeId },
                type: Connect.QueryTypes.SELECT
            }).then(results => {
                const last7Days = [];
                for (let i = 6; i >= 0; i--) {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    last7Days.push(d.toISOString().split('T')[0]);
                }

                return last7Days.map(date => {
                    const found = results.find(r => r.date === date);
                    return {
                        label: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                        value: found ? parseFloat(found.total) : 0
                    };
                });
            })
        ]);


        // Format recent transactions from orders
        const recentTransactions = recentOrders.map(order => {
            const statusColors = {
                'pending': 'warning',
                'processing': 'info',
                'shipped': 'primary',
                'delivered': 'success',
                'cancelled': 'danger',
                'refunded': 'secondary'
            };
            const statusIcons = {
                'pending': 'fa-clock',
                'processing': 'fa-spinner',
                'shipped': 'fa-shipping-fast',
                'delivered': 'fa-check',
                'cancelled': 'fa-times',
                'refunded': 'fa-undo'
            };

            return {
                id: order.orderNumber,
                date: new Date(order.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                }),
                amount: parseFloat(order.totalPrice).toFixed(2),
                status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
                icon: statusIcons[order.status] || 'fa-circle',
                color: statusColors[order.status] || 'secondary'
            };
        });



        // --- 3. Render View ---
        res.render("admin/dashboard/index", {
            title: "ផ្ទាំងគ្រប់គ្រង",
            currentPath: '/dashboard',
            storeName: userStore.name,
            stats: {
                categories: categoryCount,
                products: productCount,
                stock: totalStock || 0,
                lowStock: lowStockCount,
                sales: parseFloat(totalRevenue).toFixed(2),
                orders: totalOrders,
                users: totalUsers,
                statusCounts: statusCounts
            },
            chartData: weeklySales,
            transactions: recentTransactions,
        });

    } catch (err) {
        res.status(500).send("Server Error: " + err.message);
    }
};


