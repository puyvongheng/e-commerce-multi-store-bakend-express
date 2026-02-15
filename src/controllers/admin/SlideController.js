import { Slide } from "../../models/Slide.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure Multer for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads/slides';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

export const upload = multer({ storage: storage });

// List all slides
export const Index = async (req, res) => {
    try {
        const slides = await Slide.findAll({
            order: [['order', 'ASC'], ['createdAt', 'DESC']]
        });
        res.render("admin/slides/index", {
            title: "Slideshow Management",
            slides
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// Create a new slide
export const CreateSlide = async (req, res) => {
    try {
        const { title, link, order, isActive } = req.body;
        // Priority: File Upload -> External URL (imageUrl)
        const imageUrl = req.body.imageUrl;
        let image = req.file ? req.file.filename : (imageUrl || null);

        if (!image) {
            return res.status(400).json({ success: false, message: "Image is required (file or URL)" });
        }

        const slide = await Slide.create({
            title,
            image,
            link,
            order: order ? parseInt(order) : 0,
            isActive: isActive === 'on' || isActive === true
        });

        res.json({
            success: true,
            message: "Slide created successfully!",
            data: slide
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to create slide",
            error: err.message
        });
    }
};

// Edit an existing slide
export const EditSlide = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, link, order, isActive, imageUrl } = req.body;

        const slide = await Slide.findByPk(id);
        if (!slide) throw new Error("Slide not found");

        let image = slide.image;

        // Handle image update
        if (req.file) {
            image = req.file.filename;
            // Delete old valid local file
            if (slide.image && !slide.image.startsWith('http') && !slide.image.startsWith('https')) {
                const oldPath = path.join('./public/uploads/slides', slide.image);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        } else if (imageUrl) {
            // Update to new external URL if provided
            image = imageUrl;
            if (slide.image && !slide.image.startsWith('http') && !slide.image.startsWith('https')) {
                const oldPath = path.join('./public/uploads/slides', slide.image);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        }

        await Slide.update({
            title,
            link,
            image,
            order: order ? parseInt(order) : 0,
            isActive: isActive === 'on' || isActive === true
        }, { where: { id } });

        res.json({
            success: true,
            message: "Slide updated successfully!"
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to update slide",
            error: err.message
        });
    }
};

// Delete a slide
export const DeleteSlide = async (req, res) => {
    try {
        const { id } = req.params;
        const slide = await Slide.findByPk(id);

        if (slide && slide.image && !slide.image.startsWith('http') && !slide.image.startsWith('https')) {
            const imagePath = path.join('./public/uploads/slides', slide.image);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await Slide.destroy({ where: { id } });
        res.json({
            success: true,
            message: "Slide deleted successfully!"
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to delete slide",
            error: err.message
        });
    }
};
