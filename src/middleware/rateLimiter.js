import rateLimit from 'express-rate-limit';

// General Rate Limiter: Prevent brute force and DDoS on global scale
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per 15 mins
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter Limiter for Sensitive Endpoints (Login, Register, API)
export const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 100, // Limit each IP to 100 requests per hour for API
    message: {
        success: false,
        message: 'Too many API requests from this IP, please try again in an hour'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Brute Force Guard for Auth
export const authLimiter = rateLimit({
    windowMs: 30 * 60 * 1000, // 30 minutes
    max: 10, // Max 10 attempts per 30 minutes
    message: {
        success: false,
        message: 'Too many failed login attempts, please try again after 30 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

console.log("🚦 Rate Limiters initialized: [Global, API, Auth]");
