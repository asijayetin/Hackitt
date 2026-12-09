# CE2 — Hackitt MVC Backend

This folder contains the Express/MongoDB MVC backend and Thunder Client API collection.

## Start locally

1. In `backend`, create `.env` based on `.env.example` and set `MONGO_URI` and `JWT_SECRET`.
2. Run `npm install`, then `npm run dev`.
3. API health check: `http://localhost:5000/api/health`.

The Express app serves the CE1 static frontend for compatibility and the built React FE app from `../FE/dist` when available.
