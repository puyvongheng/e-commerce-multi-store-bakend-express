# KHQR Payment UI Integration Guide

This directory contains the converted HTML/JS assets for the KHQR payment system, replacing the previous Vue-based components.

## Files Included:
- `khqr-generator.html`: The main container with amount input and controls.
- `khqr-qr-box.html`: The premium "Poster" UI that displays the QR code.
- `khqr-service.js`: The client-side logic (Vanilla JS) to handle generation, polling, and status UI.

## How to use in your EJS pages:

### 1. Include Dependencies
Make sure you have `axios`, `Tailwind CSS`, and `FontAwesome` in your page (they are already in your project). Add the `QRCode.js` library:

```html
<script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
```

### 2. Include the HTML Components
You can use `<%- include(...) %>` if you move these to your partials folder, or simply paste the HTML content where you want it.

**Example Structure:**
```html
<div class="payment-page">
    <!-- Include Generator UI -->
    <%- include('../partials/payment/khqr-generator') %>
    
    <!-- Include QR Box (inside the generator target) -->
    <%- include('../partials/payment/khqr-qr-box') %>
</div>
```


### 3. Load the Service
Include the `khqr-service.js` at the bottom of your page:

```html
<script src="/js/khqr-service.js"></script>
```

### 4. Initialize (Optional)
The service auto-initializes if it finds `khqr-generator-root`. You can customize the merchant name:

```javascript
KHQRService.init({
    merchantName: 'Your Store Name',
    currency: 'USD'
});
```

## Backend API
The service calls the following endpoints which have been added to `src/routes/api.js`:
- `POST /api/payment/khqr/generate`: Creats the QR string.
- `GET /api/payment/khqr/status/:md5`: Checks if payment is completed.

## Development Note
If `process.env.BAKONG_TOKEN` is missing in `.env`, the system will run in **Debug Mode**, allowing you to see the UI but status checks will return `UNPAID` until a valid token is provided.
