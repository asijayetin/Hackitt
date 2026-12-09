# FE — Hackitt React Frontend

React frontend for Hackitt. It uses the CE2 REST API for authentication, profile and participant management, hackathons, teams, and team-change requests. The old CE1 page URLs are mapped to their equivalent React screens when served by the backend.

## Run

1. Start the API from `../CE2/backend`.
2. In this folder, run `npm install` and `npm run dev`.
3. Open the Vite URL printed by the command. Set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
4. Create a production build with `npm run build`. The Express server serves that build at its root URL.
