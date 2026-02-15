import express from "express";
import webRoutes from "./web/index.js";
import apiRoutes from "./api/index.js";

const router = express.Router();

// Web / UI Interface
router.use("/", webRoutes);

// API / Data Services
router.use("/api", apiRoutes);

export default router;
