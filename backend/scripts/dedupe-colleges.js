// One-off: merge duplicate colleges (case-insensitive by name).
// Usage (from /backend):  node scripts/dedupe-colleges.js          -> dry run
//                         node scripts/dedupe-colleges.js --apply  -> make changes
import "dotenv/config";
import mongoose from "mongoose";

const apply = process.argv.includes("--apply");
await mongoose.connect(process.env.MONGO_URI);
const db = mongoose.connection.db;

const colleges = await db.collection("colleges").find().sort({ _id: 1 }).toArray();
const groups = new Map();
for (const c of colleges) {
	const key = c.name.trim().toLowerCase();
	groups.set(key, [...(groups.get(key) || []), c]);
}

for (const [key, list] of groups) {
	if (list.length < 2) continue;
	const [keep, ...dupes] = list; // keep the oldest
	const dupeIds = dupes.map((d) => d._id);
	console.log(`"${keep.name}": keeping ${keep._id}, merging ${dupeIds.length} duplicate(s)`);
	for (const col of ["users", "news", "events"]) {
		const n = await db.collection(col).countDocuments({ college: { $in: dupeIds } });
		console.log(`   ${col}: ${n} document(s) point to a duplicate`);
		if (apply && n) await db.collection(col).updateMany({ college: { $in: dupeIds } }, { $set: { college: keep._id } });
	}
	if (apply) await db.collection("colleges").deleteMany({ _id: { $in: dupeIds } });
}
console.log(apply ? "Done." : "Dry run only. Re-run with --apply to make changes.");
await mongoose.disconnect();
