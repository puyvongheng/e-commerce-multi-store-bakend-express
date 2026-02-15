import compression from 'compression';

/**
 * Configure Performance Middleware
 * @param {import('express').Application} app 
 */
export const setupPerformance = (app) => {
    // 1. Enable GZIP compression
    app.use(compression({
        level: 6, // Balanced speed vs compression
        threshold: 100 * 1024, // Only compress responses larger than 100 KB

        filter: (req, res) => {
            if (req.headers['x-no-compression']) return false;
            return compression.filter(req, res);
        }
    }));

    console.log("⚡ Performance Middleware initialized: [Compression]");
};
