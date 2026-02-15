/**
 * Advanced Telegram Service (v2.0)
 * Architecture: Object-Oriented & Dynamic
 * Features: Multi-bot support, expanded API coverage, and business-logic integrations.
 */

class TelegramService {
    /**
     * Create a dynamic Telegram Terminal instance
     * @param {string} botToken - Specific bot token
     * @param {string} defaultChatId - Default target (group/user)
     */
    constructor(botToken, defaultChatId = null) {
        this.token = botToken;
        this.defaultChatId = defaultChatId;
        this.apiUrl = `https://api.telegram.org/bot${this.token}`;
    }

    /**
     * Core Command Terminal
     * @private
     */
    async _execute(method, payload) {
        try {
            if (!this.token) throw new Error('Telegram Bot Token not initialized');

            // Resolve target chat IDs (can be single string or array)
            const targets = Array.isArray(payload.chat_id || this.defaultChatId)
                ? (payload.chat_id || this.defaultChatId)
                : [payload.chat_id || this.defaultChatId];


            const responses = [];

            for (const chatId of targets) {
                if (!chatId) continue;

                const response = await fetch(`${this.apiUrl}/${method}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...payload,
                        chat_id: chatId
                    })
                });

                const result = await response.json();
                responses.push(result);

                if (!result.ok) {
                    console.error(`❌ Telegram [${method}] Error for ${chatId}:`, result.description);
                }
            }

            // Return first successful or last result if multiple, else standard result
            return responses.length === 1 ? responses[0] : { ok: responses.every(r => r.ok), details: responses };
        } catch (error) {
            console.error(`❌ Telegrtam [${method}] Exception:`, error.message);
            return { ok: false, error: error.message };
        }
    }

    /**
     * Send Advanced Text Message
     */
    async sendMessage(text, options = {}) {
        return this._execute('sendMessage', {
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: false,
            ...options
        });
    }

    /**
     * Send Visual Assets (Photos)
     */
    async sendPhoto(photo, caption = '', options = {}) {
        return this._execute('sendPhoto', {
            photo,
            caption,
            parse_mode: 'HTML',
            ...options
        });
    }

    /**
     * Send Documents (PDFs, Invoices, etc.)
     */
    async sendDocument(document, caption = '', options = {}) {
        return this._execute('sendDocument', {
            document,
            caption,
            parse_mode: 'HTML',
            ...options
        });
    }

    /**
     * Send Geographic Distribution (Location)
     */
    async sendLocation(latitude, longitude, options = {}) {
        return this._execute('sendLocation', {
            latitude,
            longitude,
            ...options
        });
    }

    /**
     * Edit Integrated Messages
     */
    async editMessage(messageId, text, options = {}) {
        return this._execute('editMessageText', {
            message_id: messageId,
            text,
            parse_mode: 'HTML',
            ...options
        });
    }

    /**
     * Terminate/Delete Messages
     */
    async deleteMessage(messageId) {
        return this._execute('deleteMessage', { message_id: messageId });
    }

    /**
     * Send Interactive Buttons (Inline Keyboard)
     */
    async sendButtons(text, buttons) {
        return this.sendMessage(text, {
            reply_markup: {
                inline_keyboard: buttons
            }
        });
    }

    // --- Static Utility Protocols ---

    /**
     * Quick Static Transmission
     */
    static async quickSend(text, chatId, token) {
        const bot = new TelegramService(token, chatId);
        return bot.sendMessage(text);
    }

    /**
     * Standardized Order Relay
     */
    static async relayOrder(order, botToken, groupId, items = [], appUrl = '') {
        const bot = new TelegramService(botToken, groupId);

        console.log(`📡 Preparing Relay for Order ${order.orderNumber}`);

        if (!bot.token || !groupId) {
            console.error('❌ Telegram Relay Failed: Bot Token or Group ID missing');
            return { ok: false, error: 'Incomplete credentials' };
        }

        const paymentMethod = order.paymentMethod || 'COD';

        let msg = `<b>📦 NEW OPERATIONAL ORDER</b>\n`;
        msg += `══════════════════════\n`;
        msg += `<b>ID:</b> <code>${order.orderNumber}</code>\n`;
        msg += `<b>VALUE:</b> <pre>$${parseFloat(order.totalPrice).toFixed(2)}</pre>\n`;
        msg += `<b>METHOD:</b> 💳 ${typeof paymentMethod === 'string' ? paymentMethod.toUpperCase() : 'COD'}\n`;

        if (items && items.length > 0) {
            msg += `══════════════════════\n`;
            msg += `<b>🛒 ITEMS:</b>\n`;
            items.forEach((item, index) => {
                const productName = item.product ? item.product.name : 'Unknown Product';
                const quantity = item.quantity;
                const price = item.price || (item.product ? item.product.price : 0);
                msg += `${index + 1}. ${productName} x${quantity} - $${parseFloat(price).toFixed(2)}\n`;
                if (item.productVariant && item.productVariant.attributeOptions) {
                    const options = item.productVariant.attributeOptions.map(o => o.value).join(', ');
                    msg += `   <i>Variant: ${options}</i>\n`;
                }
            });
        }

        msg += `══════════════════════\n`;
        msg += `<b>👤 CUSTOMER DATA:</b>\n`;
        msg += `<i>${order.shippingAddress}</i>\n`;

        if (order.notes) {
            msg += `\n<b>📝 INTEL:</b> ${order.notes}\n`;
        }

        const buttons = [];
        const row = [];

        // App URL Sanity & Button Construction
        let cleanAppUrl = appUrl ? appUrl.trim().replace(/\/+$/, '') : '';
        const isPublicUrl = cleanAppUrl && !cleanAppUrl.includes('localhost') && cleanAppUrl.startsWith('http');

        if (isPublicUrl) {
            row.push({ text: "🛰️ TRACK ORDER", url: `${cleanAppUrl}/admin/orders` });
        } else if (cleanAppUrl) {
            // If it's localhost or invalid for a button, just append it to the message text
            msg += `\n🔗 <a href="${cleanAppUrl}/admin/orders">TRACK ORDER</a>\n`;
        }

        row.push({ text: "✅ VERIFY", callback_data: `verify_${order.id}` });
        buttons.push(row);

        return bot.sendButtons(msg, buttons);
    }
}

export default TelegramService;
