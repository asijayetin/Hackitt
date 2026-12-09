# Hackitt

A hackathon management platform for students and organizers, organized for the end term evaluation.

## Repository structure

- `CE1/` — archived original vanilla project: HTML pages, CSS, JavaScript, screenshots/assets, and the API client.
- `CE2/` — backend project: Express, MongoDB/Mongoose, authentication, MVC routes/controllers/models/services, and Thunder Client collection.
- `FE/` — the React frontend, connected to the CE2 API.

## Run CE2 API

1. In `CE2/backend`, create `.env` based on `.env.example`; set `MONGO_URI` and `JWT_SECRET`.
2. Run `npm install` and `npm run dev` from `CE2/backend`.
3. Verify `http://localhost:5000/api/health`.

## Run React frontend

1. Start the backend above.
2. From `FE`, run `npm install` and `npm run dev`.
3. Vite opens the React application. Set `VITE_API_URL` to change the API base URL; default is `http://localhost:5000/api`.
4. Run `npm run build` in `FE` for production. The backend serves `FE/dist` at its root when the build exists.

The production backend serves the React single-page app for frontend routes. The old `.html` page URLs continue to open the corresponding React screens.

## Archived CE1

The original frontend files remain preserved under `CE1/Frontend`, `CE1/css`, and `CE1/js`; they are kept for reference and are no longer served by the backend. The Render blueprint is at `CE2/render.yaml`; the Netlify config builds and publishes the React app.

## Features

- Student and organizer accounts, with JWT authentication
- Hackathon creation, browsing, and joining
- Participant, team, and team-change request management
- Skill-aware team assignments, registration status, and event results

See `CE2/backend/README.md` for endpoint details and environment setup.
