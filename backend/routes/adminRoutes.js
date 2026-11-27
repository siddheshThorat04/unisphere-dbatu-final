import express from "express";
import {
	addCollege, addMeet, getColleges, deleteMeet, getLeadboard,
	deleteNews, deleteEvent, blockUser, verifyNews, verifyEvent,
} from "../controllers/adminController.js";
import protectRoute, { requireAdmin } from "../middleware/protectRoute.js";

const router = express.Router();

// Public (signup page + leaderboard)
router.get("/getClg", getColleges);
router.get("/getLeadboard", getLeadboard);

// Admin only
router.use(protectRoute, requireAdmin);
router.post("/addCollege", addCollege);
router.post("/addMeet", addMeet);
router.post("/deleteMeet/:id", deleteMeet);
router.post("/deleteNews/:id", deleteNews);
router.post("/deleteEvent/:id", deleteEvent);
router.post("/block-user/:id", blockUser);
router.post("/verifyNews/:id", verifyNews);
router.post("/verifyEvent/:id", verifyEvent);

export default router;
