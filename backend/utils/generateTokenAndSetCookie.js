import jwt from "jsonwebtoken";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
export const isProd = () => process.env.VITE_MODE === "PRODUCTION" || process.env.NODE_ENV === "production";

export const cookieOptions = () => ({
	httpOnly: true,
	secure: isProd(),
	sameSite: isProd() ? "none" : "lax",
	maxAge: THIRTY_DAYS_MS,
});

export const generateTokenAndSetCookie = (userId, res) => {
	const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
	res.cookie("token", token, cookieOptions());
	return token;
};
