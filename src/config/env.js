import dotenv from 'dotenv';
dotenv.config();

/**
 * Validated Environment Variables
 */
const env = {
    // App Basics
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.env.PORT || 3000,
    APP_NAME: process.env.APP_NAME || 'LazMarket',
    APP_URL: process.env.APP_URL || 'http://localhost:3000',

    // Database
    DB: {
        NAME: process.env.DB_NAME || 'Express',
        USER: process.env.DB_USER || 'root',
        PASS: process.env.DB_PASSWORD || '',
        HOST: process.env.DB_HOST || 'localhost',
        DIALECT: process.env.DB_DIALECT || 'mysql',
    },

    // Auth & Session
    SESSION_SECRET: process.env.SESSION_SECRET || 'laz-v-market-secret-2026',
    JWT_SECRET: process.env.JWT_SECRET || 'jwt-laz-marker-key-256',

    // Security
    CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

    // Payment Gateway (Bakong/KHQR)
    PAYMENT: {
        BAKONG_TOKEN: process.env.BAKONG_TOKEN || 'DEBUG_MODE_TOKEN',
        BAKONG_RECEIVER: process.env.BAKONG_RECEIVER || 'heng_puyvong2@aclb',
        BAKONG_MERCHANT: process.env.BAKONG_MERCHANT || 'PUYVONG SHOP',
    },


    // Rate Limiting
    RATE_LIMIT: {
        WINDOW: 15 * 60 * 1000, // 15 mins
        MAX_REQUESTS: 1000,
    },


    // File Upload Limits
    UPLOAD: {
        MAX_SIZE: 5 * 1024 * 1024, // 5MB
        TOTAL_LIMIT: 10,
    }
};

export default env;
