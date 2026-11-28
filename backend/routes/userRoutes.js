import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import {
	getMeet, getNews, getEvents, updateProfile, getProfile,
	createProject, getProjects, deleteProject, deleteNews, deleteEvent,
} from "../controllers/userController.js";
import protectRoute from "../middleware/protectRoute.js";
import { uploadToImageKit } from "../utils/imagekit.js";
import News from "../models/newsModel.js";
import Event from "../models/eventModel.js";

dotenv.config();
const router = express.Router();

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB
	fileFilter: (req, file, cb) =>
		ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed")),
});

// Parses the image, then pushes it to ImageKit and exposes the URL as req.file.location
const uploadImage = (req, res, next) =>
	upload.single("image")(req, res, async (err) => {
		if (err) return res.status(400).json({ error: err.message });
		try {
			if (req.file) req.file.location = await uploadToImageKit(req.file);
			next();
		} catch (e) {
			console.error("ImageKit upload failed:", e.message);
			res.status(502).json({ error: "Image upload failed, please try again" });
		}
	});

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

// protectRoute runs BEFORE upload so unauthenticated users cannot upload files
router.get("/getMeet", protectRoute, getMeet);

router.post("/addNews", protectRoute, uploadImage, async (req, res) => {
	try {
		if (req.user.isBlocked) return res.status(403).json({ error: "Your Account is Blocked" });
		const title = clean(req.body.title, 200);
		if (!title) return res.status(400).json({ error: "title is required" });
		const news = await News.create({
			title,
			description: clean(req.body.description, 5000),
			isForAll: req.body.isForAll === "true" || req.body.isForAll === true,
			college: req.user.college,
			postedBy: req.user._id,
			image: req.file ? req.file.location : "",
		});
		req.user.contributions += 1;
		await req.user.save();
		res.status(200).json({ message: "Sent to verification", news });
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

router.post("/addEvent", protectRoute, uploadImage, async (req, res) => {
	try {
		if (req.user.isBlocked) return res.status(403).json({ error: "Your Account is Blocked" });
		const Name = clean(req.body.Name, 200);
		if (!Name) return res.status(400).json({ error: "Name is required" });
		const event = await Event.create({
			Name,
			description: clean(req.body.description, 5000),
			college: req.user.college,
			postedBy: req.user._id,
			isForAll: req.body.isForAll === "true" || req.body.isForAll === true,
			image: req.file ? req.file.location : "",
		});
		res.status(200).json({ message: "Sent to verification", event });
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

router.get("/getNews", protectRoute, getNews);
router.get("/getEvents", protectRoute, getEvents);
router.post("/updateProfile", protectRoute, updateProfile);
router.get("/getProfile/:id", protectRoute, getProfile);
router.post("/createProject", protectRoute, createProject);
router.get("/getProjects", protectRoute, getProjects);
router.post("/deleteProject/:id", protectRoute, deleteProject);
router.post("/deleteNews/:id", protectRoute, deleteNews);
router.post("/deleteEvent/:id", protectRoute, deleteEvent);

export default router;
