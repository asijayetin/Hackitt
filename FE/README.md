# FE — Hackitt React Frontend

React frontend for Hackitt. It uses the CE2 REST API for authentication, profile and participant management, hackathons, teams, and team-change requests. The old CE1 page URLs are mapped to their equivalent React screens when served by the backend.

## React source structure

- `src/main.jsx` starts the React application.
- `src/App.jsx` handles navigation, authentication state, and page selection.
- `src/pages/` contains separate page components for the home, login/signup, dashboard, hackathons, teams, participants, history, and profile screens.
- `src/Workspace.jsx` contains the shared API-backed workspace behavior and reusable views used by the workspace pages.
- `src/apiClient.js` sends requests to the local API in development and the deployed CE2 API in production.
- `src/style.css` contains the responsive React styles.

## Run

1. Start the API from `../CE2/backend`.
2. In this folder, run `npm install` and `npm run dev`.
3. Open the Vite URL printed by the command. Set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
4. Create a production build with `npm run build`. Netlify publishes `FE/dist`; the Render backend URL serves the original CE1 frontend at its root and keeps the API under `/api`.
