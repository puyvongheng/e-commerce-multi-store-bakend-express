import express from "express";
import { Index, CreateSlide, EditSlide, DeleteSlide, upload } from "../../../controllers/admin/SlideController.js";

const router = express.Router();

router.get("/", Index);

router.post("/create", upload.single('image'), CreateSlide);
router.post("/edit/:id", upload.single('image'), EditSlide);
router.post("/delete/:id", DeleteSlide);

export default router;
