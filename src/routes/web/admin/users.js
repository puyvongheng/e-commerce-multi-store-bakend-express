import express from "express";
import { Users, CreateUser, EditUser, DeleteUser, upload } from "../../../controllers/admin/user.js";

const router = express.Router();

router.get("/", Users);
router.post("/create", upload.single('avatar'), CreateUser);
router.post("/edit/:id", upload.single('avatar'), EditUser);
router.post("/delete/:id", DeleteUser);

export default router;
