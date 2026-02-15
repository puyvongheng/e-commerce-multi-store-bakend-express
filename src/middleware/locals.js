import { Store } from "../models/Store.js";

export const globalVariables = (app) => {
    app.use((req, res, next) => {
        res.locals.currentPath = req.path;
        res.locals.appName = process.env.APP_NAME || "My App";
        next();
    });
};

export const injectUser = async (req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.shop = null;

    if (req.session.user) {
        try {
            res.locals.shop = await Store.findOne({ where: { userId: req.session.user.id } });
        } catch (e) {
            console.error("Error injecting shop:", e);
        }
    }
    next();
};
