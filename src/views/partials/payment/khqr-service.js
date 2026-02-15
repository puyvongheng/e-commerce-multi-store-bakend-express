/**
 * KHQR Service - Premium Client-Side Payment UI Logic
 * Replaces Vue components with high-performance Vanilla JS
 */

const KHQRService = {
    state: {
        amount: 0,
        currency: 'USD',
        merchantName: 'PUYVONG SHOP',
        qrString: null,
        md5: null,
        status: 'idle', // idle, loading, active, scanned, expired
        deadline: null,
        intervalId: null,
        timerId: null
    },

    

    /**
     * Initialize the service and hook into elements
     */
    init: function (config = {}) {
        if (config.merchantName) this.state.merchantName = config.merchantName;
        if (config.currency) this.state.currency = config.currency;

        // Load QRCode.js if not already present
        if (typeof QRCode === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js';
            document.head.appendChild(script);
        }

        console.log('🚀 KHQR Service Initialized');
    },

    /**
     * Generate a new QR Code
     */
    generate: async function () {
        const amountInput = document.getElementById('khqr-input-amount');
        const amount = parseFloat(amountInput.value);

        if (isNaN(amount) || amount <= 0) {
            this.notify('Please enter a valid amount', 'error');
            return;
        }

        this.state.amount = amount;
        this.setLoading(true);
        this.updateUIValues();

        try {
            // Call Backend API
            const response = await axios.post('/api/payment/khqr/generate', {
                amount: amount,
                merchantName: this.state.merchantName,
                currency: this.state.currency
            });

            if (response.data.success) {
                this.state.qrString = response.data.qrString;
                this.state.md5 = response.data.md5;
                this.state.status = 'active';

                this.renderQRCode(this.state.qrString);
                this.startSession();
                this.showQRBox(true);
            } else {
                throw new Error(response.data.message || 'Generation failed');
            }
        } catch (error) {
            console.error('KHQR Error:', error);
            this.notify(error.message || 'Connection lost. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    },

    /**
     * Render the QR Code into the display element
     */
    renderQRCode: function (text) {
        const display = document.getElementById('khqr-qrcode-display');
        display.innerHTML = ''; // Clear previous

        new QRCode(display, {
            text: text,
            width: 230,
            height: 230,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        // Hide generic placeholder
        document.getElementById('khqr-placeholder').classList.add('hidden');
        document.getElementById('khqr-qr-box-container').classList.remove('hidden');
    },

    /**
     * Start polling and countdown
     */
    startSession: function () {
        this.stopSession(); // Reset previous

        // 1. Start Polling for payment status (every 3 seconds)
        this.state.intervalId = setInterval(() => this.checkStatusNow(), 3000);

        // 2. Start Countdown (60 seconds)
        let timeLeft = 60;
        document.getElementById('khqr-timer-container').classList.remove('hidden');
        this.updateCountdownUI(timeLeft);

        this.state.timerId = setInterval(() => {
            timeLeft--;
            this.updateCountdownUI(timeLeft);

            if (timeLeft <= 0) {
                this.onExpired();
            }
        }, 1000);
    },

    stopSession: function () {
        if (this.state.intervalId) clearInterval(this.state.intervalId);
        if (this.state.timerId) clearInterval(this.state.timerId);
    },

    /**
     * Check payment status via API
     */
    checkStatusNow: async function () {
        if (!this.state.md5 || this.state.status !== 'active') return;

        try {
            const response = await axios.get(`/api/payment/khqr/status/${this.state.md5}`);

            if (response.data.status === 'PAID') {
                this.onSuccess();
            }
        } catch (error) {
            console.warn('Status check failed:', error);
        }
    },

    /**
     * Event Handlers
     */
    onSuccess: function () {
        this.state.status = 'scanned';
        this.stopSession();

        const overlay = document.getElementById('khqr-status-overlay');
        const paidView = document.getElementById('status-paid-view');
        const expiredView = document.getElementById('status-expired-view');

        overlay.classList.remove('hidden');
        paidView.classList.remove('hidden');
        expiredView.classList.add('hidden');

        // Optional: Dispatch event for parent pages
        window.dispatchEvent(new CustomEvent('khqr-paid', { detail: { md5: this.state.md5 } }));
    },

    onExpired: function () {
        this.state.status = 'expired';
        this.stopSession();

        const overlay = document.getElementById('khqr-status-overlay');
        const expiredView = document.getElementById('status-expired-view');
        const paidView = document.getElementById('status-paid-view');

        overlay.classList.remove('hidden');
        expiredView.classList.remove('hidden');
        paidView.classList.add('hidden');
    },

    refresh: function () {
        this.hideStatusOverlay();
        this.generate();
    },

    /**
     * UI Helpers
     */
    updateUIValues: function () {
        document.getElementById('khqr-merchant-name').textContent = this.state.merchantName;
        document.getElementById('khqr-amount').textContent = this.state.amount.toFixed(2);
        document.getElementById('khqr-currency').textContent = this.state.currency;
    },

    updateCountdownUI: function (seconds) {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        document.getElementById('khqr-countdown').textContent =
            `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    },

    setLoading: function (isLoading) {
        const btn = document.getElementById('khqr-btn-generate');
        const spinner = document.getElementById('khqr-loading-spinner');

        if (isLoading) {
            btn.disabled = true;
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            spinner.classList.remove('hidden');
        } else {
            btn.disabled = false;
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            spinner.classList.add('hidden');
        }
    },

    showQRBox: function (show) {
        const box = document.getElementById('khqr-qr-box-container');
        if (show) box.classList.remove('hidden');
        else box.classList.add('hidden');
    },

    hideStatusOverlay: function () {
        document.getElementById('khqr-status-overlay').classList.add('hidden');
    },

    notify: function (msg, type) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: type,
                title: msg,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        } else {
            alert(msg);
        }
    }
};

// Auto-initialize when script loads
document.addEventListener('DOMContentLoaded', () => {
    // If the elements exist on page, init
    if (document.getElementById('khqr-generator-root')) {
        KHQRService.init();
    }
});
