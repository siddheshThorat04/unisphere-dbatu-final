import mongoose from "mongoose";
import College from "../models/collegeModel.js";
import Meet from "../models/meetModel.js";
import User from "../models/userModel.js";
import News from "../models/newsModel.js";
import Event from "../models/eventModel.js";

const validId = (id) => mongoose.isValidObjectId(id);
const fail = (res, error) => {
	console.error(error.message);
	return res.status(500).json({ error: "Something went wrong" });
};

export const addCollege = async (req, res) => {
	try {
		const name = String(req.body?.name || "").trim();
		if (!name) return res.status(400).json({ error: "name is required" });
		const exists = await College.findOne({ name }).collation({ locale: "en", strength: 2 });
		if (exists) return res.status(409).json({ error: "College already exists" });
		const college = await College.create({ name });
		res.status(201).json(college);
	} catch (error) { fail(res, error); }
};

export const addMeet = async (req, res) => {
	try {
		const name = String(req.body?.name || "").trim();
		const link = String(req.body?.link || "").trim();
		if (!name || !/^https?:\/\//i.test(link)) {
			return res.status(400).json({ error: "valid name and http(s) link are required" });
		}
		const meet = await Meet.create({ name, link });
		res.status(201).json(meet);
	} catch (error) { fail(res, error); }
};

// Public: needed on the signup page before login.
export const getColleges = async (req, res) => {
	try {
		const colleges = await College.find().select("name").sort({ name: 1 });
		res.status(200).json({ colleges });
	} catch (error) { fail(res, error); }
};

const deleteById = (Model, label) => async (req, res) => {
	try {
		if (!validId(req.params.id)) return res.status(400).json({ error: "invalid id" });
		const doc = await Model.findByIdAndDelete(req.params.id);
		if (!doc) return res.status(404).json({ error: `${label} not found` });
		res.status(200).json({ message: `${label} Deleted` });
	} catch (error) { fail(res, error); }
};
export const deleteMeet = deleteById(Meet, "Meet");
export const deleteNews = deleteById(News, "News");
export const deleteEvent = deleteById(Event, "Event");

// Public leaderboard: only non-sensitive fields, blocked users excluded.
export const getLeadboard = async (req, res) => {
	try {
		const board = await User.find({ isBlocked: false })
			.sort({ contributions: -1 })
			.limit(3)
			.select("username contributions college")
			.populate("college", "name");
		res.status(200).json(board);
	} catch (error) { fail(res, error); }
};

export const blockUser = async (req, res) => {
	try {
		if (!validId(req.params.id)) return res.status(400).json({ error: "invalid id" });
		const user = await User.findById(req.params.id);
		if (!user) return res.status(404).json({ error: "User not found" });
		if (user.isAdmin) return res.status(400).json({ error: "Cannot block an admin" });
		user.isBlocked = true;
		await user.save();
		res.status(200).json({ message: "User Blocked" });
	} catch (error) { fail(res, error); }
};

const verifyById = (Model, label) => async (req, res) => {
	try {
		if (!validId(req.params.id)) return res.status(400).json({ error: "invalid id" });
		const doc = await Model.findById(req.params.id);
		if (!doc) return res.status(404).json({ error: `${label} not found` });
		doc.isVerified = true;
		await doc.save();
		res.status(200).json({ message: `${label} Verified` });
	} catch (error) { fail(res, error); }
};
export const verifyNews = verifyById(News, "News");
export const verifyEvent = verifyById(Event, "Event");
