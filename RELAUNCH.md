# Relaunch checklist

1. **Rotate every secret** (they were logged / the old admin password was public): MongoDB user password, `JWT_SECRET`, AWS `ACCESS_ID` / `ACCESS_KEY`.
2. Backend env (see `backend/.env.example`): `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, no trailing slash), `VITE_MODE=PRODUCTION`, AWS vars. The server refuses to start if `MONGO_URI`, `JWT_SECRET` or `CLIENT_URL` is missing.
3. Backend start command: `npm start`. Health check: `GET /health`.
4. Frontend env on Vercel: `VITE_MODE=PRODUCTION`, `VITE_API_PRODUCTION=<backend url>`.
5. **Make yourself admin** (the signup backdoor is removed). In MongoDB: `db.users.updateOne({ username: "YOUR_USERNAME" }, { $set: { isAdmin: true } })`
6. In the S3 bucket, restrict public write access; uploads now use unique keys under `uploads/`.
7. Existing users are unaffected (same schema, passwords still bcrypt). Users with passwords shorter than 8 chars can still log in; only new signups need 8+.
