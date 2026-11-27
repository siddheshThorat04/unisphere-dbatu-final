import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import http from "http";
import { Server } from "socket.io";

import { connectDB } from "./db/connectDB.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

for (const key of ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"]) {
	if (!process.env[key]) {
		console.error(`Missing required env var: ${key}`);
		process.exit(1);
	}
}

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const allowedOrigins = process.env.CLIENT_URL.split(",").map((s) => s.trim());

app.set("trust proxy", 1); // required behind Render/Railway/Vercel proxies for rate limiting + secure cookies
app.use(helmet());
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(cors({ origin: allowedOrigins, credentials: true }));

app.get("/", (req, res) => res.send("Server is running"));
app.get("/health", (req, res) => res.json({ ok: true }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false });

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/admin", apiLimiter, adminRoutes);
app.use("/api/user", apiLimiter, userRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
	console.error(err.message);
	res.status(500).json({ error: "Something went wrong" });
});

/* ---------------- Random chat (socket.io) ---------------- */
const io = new Server(server, { cors: { origin: allowedOrigins, credentials: true } });

const queue = new Set(); // sockets waiting for a match
const activeChats = new Map(); // socketId -> partnerId

const endChat = (socketId) => {
	const partnerId = activeChats.get(socketId);
	if (partnerId) {
		io.to(partnerId).emit("typing_stop");
		io.to(partnerId).emit("partnerLeft");
		activeChats.delete(partnerId);
	}
	activeChats.delete(socketId);
	queue.delete(socketId);
};

io.on("connection", (socket) => {
	// Basic per-socket flood control: max 10 messages / 5 s
	let bucket = [];
	const allowed = () => {
		const now = Date.now();
		bucket = bucket.filter((t) => now - t < 5000);
		if (bucket.length >= 10) return false;
		bucket.push(now);
		return true;
	};

	socket.on("joinQueue", () => {
		if (activeChats.has(socket.id)) return;
		queue.add(socket.id);
		for (const id of queue) {
			if (id !== socket.id && io.sockets.sockets.has(id)) {
				queue.delete(id);
				queue.delete(socket.id);
				activeChats.set(socket.id, id);
				activeChats.set(id, socket.id);
				io.to(socket.id).emit("matched", id);
				io.to(id).emit("matched", socket.id);
				return;
			}
		}
	});

	// Only deliver to the real partner; ignore client-supplied receivers
	socket.on("message", ({ message } = {}) => {
		const partnerId = activeChats.get(socket.id);
		if (!partnerId || typeof message !== "string" || !allowed()) return;
		io.to(partnerId).emit("message", { sender: socket.id, message: message.slice(0, 1000) });
	});

	socket.on("typing", () => {
		const p = activeChats.get(socket.id);
		if (p) io.to(p).emit("typing");
	});
	socket.on("typing_stop", () => {
		const p = activeChats.get(socket.id);
		if (p) io.to(p).emit("typing_stop");
	});

	socket.on("leaveChat", () => endChat(socket.id));
	socket.on("disconnect", () => endChat(socket.id));
});

connectDB().then(() => {
	server.listen(PORT, () => console.log("Server is running on port:", PORT));
});
