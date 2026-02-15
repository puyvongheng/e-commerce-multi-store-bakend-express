import session from "express-session";
import Connect from "./database.js";
import connectSessionSequelize from "connect-session-sequelize";
import env from "./env.js";

const SequelizeStore = connectSessionSequelize(session.Store);

const sessionStore = new SequelizeStore({
    db: Connect,
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 24 * 60 * 60 * 1000
});

export const sessionConfig = session({
    secret: env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
});

// Sync the session table
sessionStore.sync();
