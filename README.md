# Hackitt

A hackathon management platform for students and organizers, organized for the end term evaluation.

## Repository structure

- `CE1/` — original vanilla project: HTML pages, CSS, JavaScript, screenshots/assets, and the API client. Its backend API is the MVC project in `CE2/backend`.
- `CE2/` — backend project: Express, MongoDB/Mongoose, authentication, MVC routes/controllers/models/services, and Thunder Client collection.
- `FE/` — React conversion of the CE1 frontend, connected to the CE2 API.

## Run CE2 API

1. In `CE2/backend`, create `.env` based on `.env.example`; set `MONGO_URI` and `JWT_SECRET`.
2. Run `npm install` and `npm run dev` from `CE2/backend`.
3. Verify `http://localhost:5000/api/health`.

## Run React FE

1. Start the backend above.
2. From `FE`, run `npm install` and `npm run dev`.
3. Vite opens the React application. Set `VITE_API_URL` to change the API base URL; default is `http://localhost:5000/api`.
4. Run `npm run build` in `FE` for production. The backend serves `FE/dist` at its root when the build exists.

## Original CE1

The original frontend files remain preserved under `CE1/Frontend`, `CE1/css`, and `CE1/js`. Open `CE1/Frontend/index.html` with Live Server. The original frontend is served alongside the API by the CE2 Express app for compatibility.

The Render blueprint is at `CE2/render.yaml`. The Netlify redirect config for the original CE1 static site is at `CE1/netlify.toml`.

## Features

- Student and organizer accounts, with JWT authentication
- Hackathon creation, browsing, and joining
- Participant, team, and team-change request management
- Skill-aware team assignments, registration status, and event results

See `CE2/backend/README.md` for endpoint details and environment setup.
