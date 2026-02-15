import path from "path";
import expressLayouts from "express-ejs-layouts";
import express from "express";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const setupViewEngine = (app) => {
    // Body Parser Middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // EJS Setup
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, '../views'));
    app.use(expressLayouts);
    app.set('layout', 'layouts/layout');

    // Static Files (Public & Bootstrap)
    app.use(express.static(path.join(__dirname, "../../public")));
};