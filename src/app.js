import * as dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import express from "express";
import Connect from "./config/database.js";
// import { initModels } from "./models/index.js";
import { setupViewEngine } from "./config/viewEngine.js";
import cors from 'cors';
// // Initialize models and associations
// initModels();
import Router from './routes/main.js';
import apiRoutes from './routes/api.js';
import { sessionConfig } from "./config/session.js";

import { globalVariables, injectUser } from "./middleware/locals.js";
import { setupSecurity } from "./middleware/security.js";
import { setupPerformance } from "./middleware/performance.js";
import { globalLimiter, apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import cookieParser from 'cookie-parser';

import { csrfProtection, handleCsrf, handleCsrfError } from "./middleware/csrf.js";


const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
    origin: [
        '*'
    ],
    credentials: true,
}));


setupViewEngine(app);
globalVariables(app);

// 1. Performance (Compression first to compress everything that follows)
// setupPerformance(app);

// 2. Global Security Headers & Protection
// setupSecurity(app);

// 3. Rate Limiting Protection (Anti-DDoS)
// app.use(globalLimiter);

// 4. Body Parsers (MUST be before CSRF)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));


// 5. Cookie Parser & Session
app.use(cookieParser());// ដាក់ឱ្យ App ចេះអាន និងយល់ពី Cookie ដែលផ្ញើមក
app.use(sessionConfig);

// 5.5 API Routes (After parsers & session)
app.use('/api', apiRoutes);


// 6. CSRF Protection (ប្រព័ន្ធការពារសុវត្ថិភាព Form)
// ចំណាំ៖ កូដនេះនឹងដំណើរការលើគ្រប់ Route ទាំងអស់ លើកលែងតែ API
// (ព្រោះ API ជាធម្មតាគេប្រើ Token ផ្សេង មិនសូវប្រើ CSRF ដូច Web ធម្មតាទេ)

// ✅ CSRF Protection - ដំណើរការតែលើ Web Routes ប៉ុណ្ណោះ (មិនដំណើរការលើ /api/*)
// Middleware នេះនឹងត្រួតពិនិត្យថា request មកពី path ណា
// - បើមិនមែន /api/* => ប្រើ CSRF protection
// - បើជា /api/* => រំលង CSRF (ព្រោះ API routes ប្រើ authentication ផ្សេង)
app.use((req, res, next) => {
    // ត្រួតពិនិត្យថា path ចាប់ផ្តើមដោយ /api ឬអត់
    if (req.path.startsWith('/api')) {
        // បើជា API route => រំលង CSRF protection
        return next();
    }
    // បើមិនមែន API => ប្រើ CSRF protection
    csrfProtection(req, res, (err) => {
        if (err) return next(err);
        handleCsrf(req, res, next);
    });
});

app.use(injectUser);
app.use(handleCsrfError);

// Apply strict rate limiting to auth routes

// 5. Routes
app.use(Router);



// Sync database - creates tables if they don't exist
// Note: Do NOT use { alter: true } - causes "too many keys" error
// Use manual SQL migrations to add new columns (see migrations folder)
Connect.sync().then(() => {
    console.log("✅ Database connected and synchronized");
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("❌ Unable to connect to database:", err);
});
