import helmet from 'helmet';
import xss from 'xss-clean';
import hpp from 'hpp';
import cors from 'cors';

/**
 * Configure Security Middleware
 * @param {import('express').Application} app 
 */
export const setupSecurity = (app) => {
    // 1. Set Security HTTP headers

    app.use(helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false,
        crossOriginResourcePolicy: false,
        crossOriginOpenerPolicy: false,
    }));

    // 2. Data Sanitization against XSS (Cross Site Scripting)
    app.use(xss());

    // 3. Prevent HTTP Parameter Pollution
    app.use(hpp());

    // 4. Enable CORS
    app.use(cors({
        origin: process.env.CORS_ORIGIN || '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id']
    }));


    console.log("🛡️  Security Middleware initialized: [Helmet, XSS, HPP, CORS]");
};
