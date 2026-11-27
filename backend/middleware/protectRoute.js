import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

const protectRoute = async (req, res, next) => {
	try {
		const token = req.cookies?.token;
		if (!token) return res.status(401).json({ error: "Please login first" });

		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const user = await User.findById(decoded.userId);
		if (!user) return res.status(401).json({ error: "User not found" });

		req.user = user;
		next();
	} catch (error) {
		return res.status(401).json({ error: "Invalid or expired session" });
	}
};

export const requireAdmin = (req, res, next) => {
	if (!req.user?.isAdmin) return res.status(403).json({ error: "Admin access required" });
	next();
};

export default protectRoute;
