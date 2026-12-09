# FE — Hackitt React Frontend

React conversion of Hackitt CE1. It uses the existing CE2 REST API for login, signup, hackathon listing, joining events, and organizer event creation.

## Run

1. Start the API from `../CE2/backend`.
2. In this folder, run `npm install` and `npm run dev`.
3. Open the Vite URL printed by the command. Set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
4. Create a production build with `npm run build`. The Express server serves that build at its root URL.
