import ImageKit, { toFile } from "@imagekit/nodejs";
import crypto from "crypto";
import path from "path";

let client;
const getClient = () => {
	if (!process.env.IMAGEKIT_PRIVATE_KEY) throw new Error("IMAGEKIT_PRIVATE_KEY is not set");
	if (!client) client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
	return client;
};

// Uploads an in-memory file (multer memoryStorage) and returns its public URL.
export const uploadToImageKit = async (file) => {
	const ext = path.extname(file.originalname).toLowerCase();
	const fileName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
	const res = await getClient().files.upload({
		file: await toFile(file.buffer, fileName),
		fileName,
		folder: process.env.IMAGEKIT_FOLDER || "/unisphere",
		useUniqueFileName: true,
	});
	return res.url;
};
