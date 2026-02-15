import { User } from "../../models/User.js";
import { Cart, CartItem } from "../../models/Cart.js";
import { Order } from "../../models/Order.js";
import { OrderItem } from "../../models/OrderItem.js";
import { Coupon } from "../../models/Coupon.js";
import { Address } from "../../models/Address.js";
import { Payment } from "../../models/Payment.js";
import { PaymentMethod } from "../../models/PaymentMethod.js";
import { StockLog } from "../../models/StockLog.js";
import { Store } from "../../models/Store.js";
import { Product } from "../../models/Product.js";
import { ProductVariant } from "../../models/ProductVariant.js";
import { UserWallet } from "../../models/UserWallet.js";
import { WalletTransaction } from "../../models/WalletTransaction.js";
import { AttributeOption } from "../../models/AttributeOption.js";
import { Attribute } from "../../models/Attribute.js";
import { DeliveryMethod } from "../../models/DeliveryMethod.js";
import { StoreDeliveryMethod } from "../../models/StoreDeliveryMethod.js";
import { Op } from "sequelize";
import TelegramService from "../../services/telegram/TelegramService.js";

// View Checkout Page
export const getCheckout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const selectedInfo = req.query.items; // Expects comma-separated IDs: "1,2,3"

        const cartItemWhere = {};
        if (selectedInfo) {
            const ids = selectedInfo.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));
            if (ids.length > 0) {
                cartItemWhere.id = { [Op.in]: ids };
            }
        }

        const cart = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                where: cartItemWhere,
                required: !!selectedInfo, // If filtering, we need matches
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

        if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
            // If they tried to checkout specific items but none were found/valid, redirect back
            if (selectedInfo) {
                return res.redirect("/cart");
            }
            return res.redirect("/cart");
        }

        const addresses = await Address.findAll({
            where: { userId },
            order: [['isDefault', 'DESC']]
        });

        const paymentMethods = await PaymentMethod.findAll({
            where: { isActive: true }
        });

        const wallet = await UserWallet.findOne({ where: { userId } }) || { balance: 0 };

        // Group items by store and fetch delivery methods for each store
        const itemsByStoreList = {};
        for (const item of cart.cartItems) {
            if (!item.product) continue;
            const storeId = item.product.storeId;
            if (!itemsByStoreList[storeId]) {
                const store = await Store.findByPk(storeId);

                // Fetch active delivery methods for this store
                const storeDeliveryMethods = await StoreDeliveryMethod.findAll({
                    where: { storeId, isActive: true },
                    include: [DeliveryMethod]
                });

                itemsByStoreList[storeId] = {
                    id: storeId,
                    name: store ? store.name : 'Unknown Store',
                    items: [],
                    deliveryMethods: storeDeliveryMethods.map(dm => ({
                        id: dm.deliveryMethodId,
                        name: dm.delivery_method ? dm.delivery_method.name : 'Standard',
                        price: parseFloat(dm.price),
                        multiplier: dm.delivery_method ? dm.delivery_method.multiplier : 1
                    }))
                };
            }
            itemsByStoreList[storeId].items.push(item);
        }

        const stores = Object.values(itemsByStoreList);

        res.render("shop/Checkout/index", {
            layout: "layouts/shopping",
            title: "Secure Checkout",
            cart,
            stores,
            addresses,
            paymentMethods,
            wallet,
            selectedItems: selectedInfo
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// API: Get Checkout Data for Mobile
export const getCheckoutApi = async (req, res) => {
    try {
        const userId = req.user?.id || req.query.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const selectedInfo = req.query.items;

        const cartItemWhere = {};
        if (selectedInfo) {
            const ids = selectedInfo.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));
            if (ids.length > 0) {
                cartItemWhere.id = { [Op.in]: ids };
            }
        }

        const cart = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                where: cartItemWhere,
                required: true,
                include: [
                    { model: Product, include: [Store] },
                    {
                        model: ProductVariant,
                        as: 'productVariant',
                        include: [{ model: AttributeOption, include: [Attribute] }]
                    }
                ]
            }
        });

        if (!cart) return res.json({ success: true, stores: [], wallet: { balance: 0 } });

        const wallet = await UserWallet.findOne({ where: { userId } }) || { balance: 0 };

        const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http') || imagePath.startsWith('https')) return imagePath;
            const baseUrl = process.env.APP_URL || '';
            const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
            const finalPath = cleanPath.startsWith('uploads/') ? cleanPath.substring(8) : cleanPath;
            return `${baseUrl}/uploads/${finalPath}`;
        };

        const itemsByStoreList = {};
        for (const item of cart.cartItems) {
            if (!item.product) continue;
            const storeId = item.product.storeId;
            if (!itemsByStoreList[storeId]) {
                const store = item.product.store;
                const storeDeliveryMethods = await StoreDeliveryMethod.findAll({
                    where: { storeId, isActive: true },
                    include: [DeliveryMethod]
                });

                itemsByStoreList[storeId] = {
                    id: storeId,
                    name: store ? store.name : 'Unknown Store',
                    items: [],
                    deliveryMethods: storeDeliveryMethods.map(dm => ({
                        id: dm.deliveryMethodId,
                        name: dm.delivery_method ? dm.delivery_method.name : 'Standard',
                        price: parseFloat(dm.price)
                    }))
                };
            }

            // Format images and clean sequelize object
            const itemJson = item.toJSON();
            if (itemJson.product) {
                itemJson.product.image = getImageUrl(itemJson.product.image);
            }
            if (itemJson.productVariant && itemJson.productVariant.image) {
                itemJson.productVariant.image = getImageUrl(itemJson.productVariant.image);
            }

            itemsByStoreList[storeId].items.push(itemJson);
        }


        res.json({
            success: true,
            stores: Object.values(itemsByStoreList),
            wallet: { balance: parseFloat(wallet.balance) }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};




// Process Checkout
export const checkout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { addressId, address, couponCode, paymentMethod, notes, selectedCartItemIds, storeDeliveryMethods } = req.body;

        // Build filtering condition for CartItems
        const cartItemWhere = {};
        if (selectedCartItemIds && Array.isArray(selectedCartItemIds) && selectedCartItemIds.length > 0) {
            cartItemWhere.id = { [Op.in]: selectedCartItemIds };
        }

        const cart = await Cart.findOne({
            where: { userId },
            include: {
                model: CartItem,
                where: cartItemWhere, // Apply filter here
                required: true,       // Ensure we get only carts with matching items
                include: [
                    { model: Product, include: [Store] },
                    { model: ProductVariant, as: 'productVariant', include: [AttributeOption] }
                ]
            }
        });

        if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
            return res.status(400).json({ success: false, message: "No items selected for checkout" });
        }

        for (const item of cart.cartItems) {
            if (!item.product) continue; // Skip if product doesn't exist anymore
            const stockQty = item.productVariant ? item.productVariant.qty : item.product.qty;
            if (stockQty < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}${item.productVariant ? ' (Selected Variant)' : ''}`
                });
            }
        }

        let shippingAddress = '';

        if (addressId) {
            const addr = await Address.findByPk(addressId);
            if (addr && addr.userId === userId) {
                shippingAddress = `${addr.addressLine1}, ${addr.city}, ${addr.postalCode}, ${addr.country}`;
            }
        }

        // 2️⃣ default address
        if (!shippingAddress) {
            const defaultAddr = await Address.findOne({
                where: { userId, isDefault: true },
            });

            if (defaultAddr) {
                shippingAddress = `${defaultAddr.addressLine1}, ${defaultAddr.city}, ${defaultAddr.postalCode}, ${defaultAddr.country}`;
            }
        }

        // 3️⃣ manual address
        if (!shippingAddress && address) {
            shippingAddress = address;
        }

        // 4️⃣ guard
        if (!shippingAddress) {
            return res.status(400).json({
                success: false,
                message: "សូមបញ្ចូលទីតាំង",
            });
        }




        const itemsByStore = {};
        for (const item of cart.cartItems) {
            if (!item.product) continue;
            const storeId = item.product.storeId;
            if (!itemsByStore[storeId]) {
                itemsByStore[storeId] = {
                    storeId,
                    storeName: item.product.store?.name || 'Unknown Store',
                    items: []
                };
            }
            itemsByStore[storeId].items.push(item);
        }

        const storeCount = Object.keys(itemsByStore).length;
        const grandSubtotal = cart.cartItems.reduce((acc, item) => {
            if (!item.product) return acc;
            const itemPrice = item.productVariant ? item.productVariant.price : item.product.price;
            return acc + (parseFloat(itemPrice) * item.quantity);
        }, 0);

        let storeDiscounts = {};
        let couponId = null;

        if (couponCode) {
            const coupon = await Coupon.findOne({
                where: {
                    code: couponCode.toUpperCase(),
                    isActive: true,
                    startDate: { [Op.lte]: new Date() },
                    endDate: { [Op.gte]: new Date() }
                }
            });

            if (coupon) {
                if (!(coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)) {
                    // Check if user has already used this coupon
                    const existingOrder = await Order.findOne({
                        where: {
                            userId,
                            couponId: coupon.id,
                            status: { [Op.ne]: 'cancelled' }
                        }
                    });

                    if (existingOrder) {
                        return res.status(400).json({ success: false, message: "You have already used this coupon" });
                    }

                    if (coupon.storeId) {
                        const targetStoreId = coupon.storeId;
                        if (itemsByStore[targetStoreId]) {
                            const storeSubtotal = itemsByStore[targetStoreId].items.reduce((acc, item) => {
                                const itemPrice = item.productVariant ? item.productVariant.price : item.product.price;
                                return acc + (parseFloat(itemPrice) * item.quantity);
                            }, 0);

                            if (storeSubtotal >= coupon.minPurchase) {
                                let localDiscount = coupon.type === 'percentage' ? (storeSubtotal * coupon.value) / 100 : coupon.value;
                                if (coupon.type === 'percentage' && coupon.maxDiscount) localDiscount = Math.min(localDiscount, coupon.maxDiscount);
                                storeDiscounts[targetStoreId] = Math.min(localDiscount, storeSubtotal);
                                couponId = coupon.id;
                                await coupon.increment('usedCount');
                            }
                        }
                    } else if (grandSubtotal >= coupon.minPurchase) {
                        let totalDiscount = coupon.type === 'percentage' ? (grandSubtotal * coupon.value) / 100 : coupon.value;
                        if (coupon.type === 'percentage' && coupon.maxDiscount) totalDiscount = Math.min(totalDiscount, coupon.maxDiscount);
                        totalDiscount = Math.min(totalDiscount, grandSubtotal);

                        for (const [sId, sData] of Object.entries(itemsByStore)) {
                            const sSubtotal = sData.items.reduce((acc, item) => {
                                const itemPrice = item.productVariant ? item.productVariant.price : item.product.price;
                                return acc + (parseFloat(itemPrice) * item.quantity);
                            }, 0);
                            const proportion = grandSubtotal > 0 ? (sSubtotal / grandSubtotal) : 0;
                            storeDiscounts[sId] = totalDiscount * proportion;
                        }
                        couponId = coupon.id;
                        await coupon.increment('usedCount');
                    }
                }
            }


        }

        const pMethod = await PaymentMethod.findOne({ where: { code: paymentMethod } });
        const paymentMethodId = pMethod ? pMethod.id : null;

        let userWallet = null;
        let totalToPay = 0;

        // Final validation and shipping calculation
        for (const [storeId, storeData] of Object.entries(itemsByStore)) {
            const sSubtotal = storeData.items.reduce((acc, item) => {
                const itemPrice = item.productVariant ? item.productVariant.price : item.product.price;
                return acc + (parseFloat(itemPrice) * item.quantity);
            }, 0);

            // Calculate shipping for this store
            let sShipping = 0;
            const chosenMethodId = storeDeliveryMethods ? storeDeliveryMethods[storeId] : null;
            if (chosenMethodId) {
                const sdm = await StoreDeliveryMethod.findOne({
                    where: { storeId, deliveryMethodId: chosenMethodId, isActive: true }
                });
                if (sdm) {
                    sShipping = parseFloat(sdm.price);
                }
            }
            storeData.shipping = sShipping;
            totalToPay += (sSubtotal + sShipping);
        }

        if (paymentMethod === 'user_wallet') {
            userWallet = await UserWallet.findOne({ where: { userId } });
            if (!userWallet || parseFloat(userWallet.balance) < totalToPay) {
                return res.status(400).json({ success: false, message: `Insufficient wallet balance. Total required: $${totalToPay.toFixed(2)}` });
            }
        }


        const createdOrders = [];
        for (const [storeId, storeData] of Object.entries(itemsByStore)) {
            const storeSubtotal = storeData.items.reduce((acc, item) => {
                const itemPrice = item.productVariant ? item.productVariant.price : item.product.price;
                return acc + (parseFloat(itemPrice) * item.quantity);
            }, 0);

            const storeDiscount = storeDiscounts[storeId] || 0;
            const storeShipping = storeData.shipping || 0;
            const storeTotalPrice = storeSubtotal + storeShipping - storeDiscount;

            const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5)}-S${storeId}`;

            const order = await Order.create({
                orderNumber,
                subtotal: storeSubtotal,
                shipping: storeShipping,
                totalPrice: storeTotalPrice,
                shippingAddress,
                billingAddress: shippingAddress,
                paymentMethodId,
                deliveryMethodId: storeDeliveryMethods ? storeDeliveryMethods[storeId] : null,
                notes: notes ? `${notes} [Store: ${storeData.storeName}]` : `Store: ${storeData.storeName}`,
                userId,
                discount: storeDiscount,
                couponId: storeDiscount > 0 ? couponId : null,
                storeId: parseInt(storeId)
            });

            for (const item of storeData.items) {
                const itemPrice = item.productVariant ? parseFloat(item.productVariant.price) : parseFloat(item.product.price);
                const oldQty = item.productVariant ? item.productVariant.qty : item.product.qty;

                await OrderItem.create({
                    orderId: order.id,
                    productId: item.productId,
                    productVariantId: item.productVariantId,
                    quantity: item.quantity,
                    price: itemPrice,
                    subtotal: itemPrice * item.quantity
                });

                if (item.productVariant) {
                    await ProductVariant.decrement('qty', { by: item.quantity, where: { id: item.productVariantId } });
                } else {
                    await Product.decrement('qty', { by: item.quantity, where: { id: item.productId } });
                }
                await Product.increment('salesCount', { by: item.quantity, where: { id: item.productId } });

                await StockLog.create({
                    productId: item.productId,
                    productVariantId: item.productVariantId,
                    type: 'sale',
                    quantity: -item.quantity,
                    oldStock: oldQty,
                    newStock: oldQty - item.quantity,
                    userId
                });
            }



            await Payment.create({
                orderId: order.id,
                transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                amount: storeTotalPrice,
                paymentMethodId,
                status: paymentMethod === 'user_wallet' ? 'completed' : 'pending',
                paymentDate: new Date()
            });

            // Fetch Store Info once for the loop
            const storeInfo = await Store.findByPk(storeId);

            if (paymentMethod === 'user_wallet' && userWallet) {
                // 1. Deduct from Customer
                const oldBalance = parseFloat(userWallet.balance);
                const newBalance = oldBalance - storeTotalPrice;
                await userWallet.update({ balance: newBalance });

                await WalletTransaction.create({
                    userId,
                    amount: -storeTotalPrice,
                    type: 'purchase',
                    status: 'completed',
                    paymentMethod: 'user_wallet',
                    referenceId: order.orderNumber,
                    description: `Payment for Order #${order.orderNumber}`
                });

                // 2. Credit to Store Owner
                if (storeInfo && storeInfo.userId) {
                    const [storeOwnerWallet] = await UserWallet.findOrCreate({
                        where: { userId: storeInfo.userId },
                        defaults: { balance: 0 }
                    });

                    await storeOwnerWallet.increment('balance', { by: storeTotalPrice });

                    await WalletTransaction.create({
                        userId: storeInfo.userId,
                        amount: storeTotalPrice,
                        type: 'sale',
                        status: 'completed',
                        paymentMethod: 'user_wallet',
                        referenceId: order.orderNumber,
                        description: `Earning from Order #${order.orderNumber}`
                    });
                }



                await order.update({ status: 'processing', paymentStatus: 'paid' });
            }

            createdOrders.push({
                orderNumber: order.orderNumber,
                orderId: order.id,
                storeName: storeData.storeName,
                totalPrice: storeTotalPrice
            });


            // 3. Send Telegram notification to Store Owner
            setImmediate(async () => {
                try {
                    const storeInfo = await Store.findByPk(storeId);
                    if (storeInfo && storeInfo.telegramBotToken && storeInfo.telegramGroupId) {
                        order.paymentMethod = paymentMethod; // For display in Telegram
                        const appUrl = process.env.APP_URL || '';
                        // relayOrder handles the formatting and sending of the detailed message
                        await TelegramService.relayOrder(
                            order,
                            storeInfo.telegramBotToken,
                            storeInfo.telegramGroupId,
                            storeData.items,
                            appUrl
                        );
                    }
                } catch (tgErr) {
                    console.error(`Telegram Notification Error for Store ${storeId}:`, tgErr.message);
                }
            });




        }

        // Remove processed items from cart
        const processedItemIds = cart.cartItems.map(item => item.id);
        if (processedItemIds.length > 0) {
            await CartItem.destroy({
                where: {
                    id: { [Op.in]: processedItemIds }
                }
            });
        }

        res.json({
            success: true,
            message: `Successfully created ${createdOrders.length} order(s)`,
            orders: createdOrders,
            orderNumber: createdOrders[0].orderNumber,
            orderId: createdOrders[0].orderId
        });
    } catch (err) {
        console.error("Checkout Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};
