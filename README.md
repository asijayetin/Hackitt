# Hackitt

**Plan hackathons. Bring students together. Build balanced teams.**

Hackitt is a hackathon management platform for students and organizers. Organizers can create events, manage registrations, assign participants to teams, review team change requests, and publish results. Students can discover hackathons, join events, see their team, and follow event results.

This repository contains the original vanilla frontend, an Express and MongoDB API, and a React frontend connected to that API.

<p>
  <img alt="React" src="https://img.shields.io/badge/React-Frontend-149eca?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-Build%20tool-646CFF?logo=vite&logoColor=white">
  <img alt="Node.js and Express" src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white">
  <img alt="MongoDB and Mongoose" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white">
</p>

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Team assignment](#team-assignment)
- [API overview](#api-overview)
- [Deployment](#deployment)

## Features

### For students

- Create an account, sign in, and update a profile and skill.
- Browse hackathons, filter events, and register for open events.
- View assigned teammates and request a team change.
- See completed event results and prize information.

### For organizers

- Create and manage hackathons, team sizes, required skills, and prize amounts.
- Review registrations, teams, and participant details.
- Close or reopen registration and reassign participants when needed.
- Review team change requests and publish event results.
- Generate general teams and export the generated teams as CSV.

### Team assignment

When students register, Hackitt assigns them to teams with available capacity. It favors teams with fewer members and, when team sizes are equal, places a student with a skill that is less represented on the team. If every existing team is full, the API creates another team.

## Screenshots

The screenshots below show the archived CE1 interface included in this repository.

| Organizer: create a hackathon | Organizer: manage participants |
| --- | --- |
| ![Create a hackathon](CE1/assets/screenshots/organizer-create-hackathon.png) | ![Registered participants](CE1/assets/screenshots/organizer-registered-participants.png) |

| Student: browse and join events | Student: view team and request a change |
| --- | --- |
| ![Open and joined hackathons](CE1/assets/screenshots/student-open-and-joined-hackathons.png) | ![Assigned team and change request](CE1/assets/screenshots/student-assigned-team-and-change-request.png) |

## Technology stack

| Area | Technologies |
| --- | --- |
| React frontend (`FE/`) | React, Vite, JavaScript, Fetch API |
| Backend (`CE2/backend/`) | Node.js, Express, Mongoose |
| Database | MongoDB |
| Authentication | JSON Web Tokens, bcryptjs password hashing |
| Deployment configuration | Render, Netlify |

## Repository structure

```text
Hackitt/
├── CE1/                         # Archived vanilla frontend and screenshots
│   ├── Frontend/                # HTML pages
│   ├── assets/screenshots/      # Project screenshots
│   ├── css/                     # Stylesheets
│   └── js/                      # Frontend scripts and API client
├── CE2/
│   ├── backend/                 # Express API and MongoDB/Mongoose models
│   │   └── src/
│   │       ├── config/          # Database connection
│   │       ├── controllers/     # Request handlers
│   │       ├── middleware/      # Authentication middleware
│   │       ├── models/          # Mongoose models
│   │       ├── routes/          # API routes
│   │       └── services/        # Team assignment logic
│   ├── render.yaml              # Render Blueprint configuration
│   └── thunder-client/          # API collection and local environment
├── FE/                          # React frontend connected to the API
├── netlify.toml                 # Netlify build and SPA routing configuration
└── README.md
```

## Run locally

### Requirements

- Node.js LTS and npm
- A MongoDB connection string, such as a MongoDB Atlas URI

### 1. Get the project

```bash
git clone https://github.com/asijayetin/Hackitt.git
cd Hackitt
```

### 2. Configure and start the API

In a terminal:

```bash
cd CE2/backend
cp .env.example .env
```

Open `CE2/backend/.env` and set `MONGO_URI` and `JWT_SECRET` as described in [Environment variables](#environment-variables). Then install and start the API:

```bash
npm install
npm run dev
```

The API runs at `http://localhost:5000`. Check that it is responding:

```text
http://localhost:5000/api/health
```

### 3. Start the React frontend

In a second terminal, from the repository root:

```bash
cd FE
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

To build the frontend for production:

```bash
npm run build
```

The production files are generated in `FE/dist/`. Set `VITE_API_URL` if the API is hosted somewhere other than the frontend's configured default.

## Environment variables

Create `CE2/backend/.env` from `CE2/backend/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

For the React app, `VITE_API_URL` is optional. It must point to the API base URL, including `/api`, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

Do not commit `.env` files or expose database credentials or JWT secrets.

## Team assignment

For each hackathon, the API maintains teams with a maximum size. As participants join, it chooses a team with room, preferring a smaller team and then the team with fewer members of the participant's skill. If no team has space, a new team is created. Organizers can also reassign participants and handle team change requests.

## API overview

All API endpoints use the `/api` base path. The main route groups are:

| Route | Purpose |
| --- | --- |
| `/api/health` | Check API availability |
| `/api/auth` | Sign up, log in, and manage the signed-in profile |
| `/api/hackathons` | Create, browse, join, and manage hackathons and results |
| `/api/participants` | Organizer participant management |
| `/api/teams` | Team management, generation, and membership |
| `/api/team-change-requests` | Submit and review team change requests |

Protected routes expect the token returned by login or signup in the request header:

```http
Authorization: Bearer <token>
```

For the complete endpoint list and request fields, see [`CE2/backend/README.md`](CE2/backend/README.md). A Thunder Client collection and local environment are available in `CE2/thunder-client/`.

## Deployment

- **Render:** `CE2/render.yaml` defines the backend service, health check, and build configuration. Configure `MONGO_URI` for the service; the blueprint generates `JWT_SECRET`. The backend serves the archived CE1 website at its root URL and exposes the API under `/api`.
- **Netlify:** `netlify.toml` builds and publishes the React frontend from `FE/`. Set `VITE_API_URL` to the deployed API base URL in the Netlify build environment.

The React application and the archived CE1 website are separate frontend experiences in this repository. The Render backend URL serves CE1; Netlify is configured for the React app.

---

Built as an end-term evaluation project.
