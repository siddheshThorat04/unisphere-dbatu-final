import express from "express";
import crypto from "crypto";
import path from "path";
import multer from "multer";
import multerS3 from "multer-s3";
import dotenv from "dotenv";
import { S3Client } from "@aws-sdk/client-s3";
import {
	getMeet, getNews, getEvents, updateProfile, getProfile,
	createProject, getProjects, deleteProject, deleteNews, deleteEvent,
} from "../controllers/userController.js";
import protectRoute from "../middleware/protectRoute.js";
import News from "../models/newsModel.js";
import Event from "../models/eventModel.js";

dotenv.config();
const router = express.Router();

const s3 = new S3Client({
	region: process.env.AWS_REGION || "eu-north-1",
	credentials: { accessKeyId: process.env.ACCESS_ID, secretAccessKey: process.env.ACCESS_KEY },
});

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const upload = multer({
	limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB
	fileFilter: (req, file, cb) =>
		ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed")),
	storage: multerS3({
		s3,
		bucket: process.env.BUCKET_NAME,
		contentType: multerS3.AUTO_CONTENT_TYPE,
		// Unique key: prevents one user overwriting another's file
		key: (req, file, cb) =>
			cb(null, `uploads/${Date.now()}-${crypto.randomBytes(8).toString("hex")}${path.extname(file.originalname).toLowerCase()}`),
	}),
});

// Wrap multer so upload errors return clean JSON
const uploadImage = (req, res, next) =>
	upload.single("image")(req, res, (err) => (err ? res.status(400).json({ error: err.message }) : next()));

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
