# FE — Hackitt React Frontend

React frontend for Hackitt. It uses the CE2 REST API for authentication, profile and participant management, hackathons, teams, and team-change requests. The old CE1 page URLs are mapped to their equivalent React screens when served by the backend.

## React source structure

- `src/main.jsx` starts the React application.
- `src/App.jsx` handles navigation, authentication state, and page selection.
- `src/pages/` contains the React UI for the home, login/signup, dashboard, hackathon list and details, teams, participants, history, and profile screens.
- `src/hooks/useWorkspaceData.js` shares API loading and form submission behavior without combining the page UI.
- `src/components/WorkspaceUI.jsx` contains reusable cards, fields, buttons, loading, and empty-state components.
- `src/apiClient.js` sends requests to the local API in development and the deployed CE2 API in production.
- `src/style.css` contains the responsive React styles.

## Run

1. Start the API from `../CE2/backend`.
2. In this folder, run `npm install` and `npm run dev`.
3. Open the Vite URL printed by the command. Set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
4. Create a production build with `npm run build`. Netlify and the Render backend serve `FE/dist`; the API is available under `/api` on Render.
