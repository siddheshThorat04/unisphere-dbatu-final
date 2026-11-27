import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/userModel.js";
import College from "../models/collegeModel.js";
import { generateTokenAndSetCookie, cookieOptions } from "../utils/generateTokenAndSetCookie.js";

// Never send the password hash or internal flags the client does not need.
const safeUser = (u) => ({
	_id: u._id,
	username: u.username,
	college: u.college,
	isAdmin: u.isAdmin,
	isBlocked: u.isBlocked,
	contributions: u.contributions,
});

export const signup = async (req, res) => {
	try {
		const { username, password, college } = req.body || {};
		if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !college) {
			return res.status(400).json({ error: "all fields are required" });
		}
		if (password.length < 8) {
			return res.status(400).json({ error: "password must be at least 8 characters" });
		}
		if (!mongoose.isValidObjectId(college) || !(await College.exists({ _id: college }))) {
			return res.status(400).json({ error: "please select a valid college" });
		}
		if (await User.findOne({ username: username.trim() })) {
			return res.status(409).json({ error: "user already exists" });
		}

		const hashedPassword = await bcrypt.hash(password, 12);
		// isAdmin is never set from client input. Promote admins manually in the database.
		const newUser = await User.create({ username: username.trim(), password: hashedPassword, college });

		generateTokenAndSetCookie(newUser._id, res);
		res.status(201).json({ message: "signed up successfully", user: safeUser(newUser) });
	} catch (error) {
		if (error.code === 11000) return res.status(409).json({ error: "user already exists" });
		console.error("signup error:", error.message);
		res.status(500).json({ error: "Something went wrong" });
	}
};

export const login = async (req, res) => {
	try {
		const { username, password } = req.body || {};
		if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
			return res.status(400).json({ error: "all fields are required" });
		}
		const user = await User.findOne({ username }).select("+password");
		const ok = user && (await bcrypt.compare(password, user.password));
		if (!ok) return res.status(400).json({ error: "invalid username or password" });

		generateTokenAndSetCookie(user._id, res);
		res.status(200).json({ message: "logged in successfully", user: safeUser(user) });
	} catch (error) {
		console.error("login error:", error.message);
		res.status(500).json({ error: "Something went wrong" });
	}
};

export const logout = async (req, res) => {
	res.clearCookie("token", { ...cookieOptions(), maxAge: undefined });
	res.status(200).json({ message: "logged out successfully" });
};

export const refreshToken = async (req, res) => {
	try {
		generateTokenAndSetCookie(req.user._id, res);
		res.status(200).json({ message: "token refreshed successfully", user: safeUser(req.user) });
	} catch (error) {
		res.status(500).json({ error: "Something went wrong" });
	}
};
