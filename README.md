# Hackitt | Hackathon & Team Management

Hackitt helps students who register individually find a team for a hackathon. Organizers set the event rules, review team assignments and publish the winners. Students can see who they are working with, request a team change and return to their event history after the results are announced.

## Live project

| Deployment | Open | What to look for |
| --- | --- | --- |
| **Frontend · Netlify** | **[Launch the React application](https://hackitt-team.netlify.app)** | Start here for the student and organizer dashboards. |
| **Backend · Render** | **[Open the backend service](https://hackitt-api.onrender.com)** · **[Check the API response](https://hackitt-api.onrender.com/api/health)** | The service hosts the built React app at `/` and the Express API under `/api`. The health link returns JSON. |

## Project modules

| Module | What it demonstrates | Where to review it |
| --- | --- | --- |
| **CE1 · Original frontend** | A multipage interface built with HTML, CSS and browser JavaScript. Forms and page scripts connect to the API through Fetch. | [CE1 walkthrough and screenshots](#ce1-original-frontend) |
| **CE2 · Backend engineering** | Express routes, JWT authentication, role checks, MongoDB persistence and the team assignment algorithm. | [CE2 architecture, setup and sample requests](#ce2-backend-engineering) |
| **FE · React frontend** | Role-specific pages, reusable components, state, effects and a custom hook for loading workspace data. | [React implementation and build guide](#fe-react-frontend) |

## From registration to results

1. **Create an event.** An organizer chooses team size limits, the initial team count, eligible skills and prize amounts.
2. **Register as a student.** A student browses open events and joins one that matches their profile skill. Events without a skill requirement accept any skill.
3. **Assign a team.** The first participants seed the starter teams. After that, the API chooses the smallest team with room. When two teams have the same size, it prefers the one with fewer members who share the incoming student's skill. If all teams are full, it creates another.
4. **Manage changes.** Students can view teammates and request a change. Organizers can review requests or remove a student from a team while keeping their event registration for reassignment.
5. **Publish results.** After closing registration, the organizer selects the winning teams. The event stores the ranks, prizes and winning member lists for the results view.

## CE1 Original frontend

The first version uses a separate HTML page for each screen. Shared styles and browser scripts connect the student and organizer pages to the API.

| Part | What to inspect |
| --- | --- |
| [HTML pages](CE1/Frontend/) | The landing page, login and signup forms, student and organizer dashboards, participant lists and profiles. |
| [Stylesheets](CE1/css/) | Shared page and profile styles. |
| [Browser scripts](CE1/js/) | Event browsing, participant management, team generation and student history. |
| [API client](CE1/js/api.js) | Sends JSON using Fetch, attaches the session token to requests and reports API errors. |
| [Screenshots](CE1/assets/screenshots/) | Six original views covering the organizer and student workflows. |

## CE2 Backend engineering

When a student selects **Join**, the Express API processes the request in the following order.

| Stage | What happens |
| --- | --- |
| [Route](CE2/backend/src/routes/hackathonRoutes.js) | A student sends `POST /api/hackathons/:id/join`. |
| [Middleware](CE2/backend/src/middleware/auth.js) | The API checks the bearer token and requires the student role. |
| [Controller](CE2/backend/src/controllers/hackathonController.js) | The handler checks registration status and skill eligibility and records the participant. |
| [Service](CE2/backend/src/services/hackathonTeams.js) | The assignment logic considers the starter team count, available capacity, current team size and skill distribution. |
| [Models](CE2/backend/src/models/) | Event registration belongs to the hackathon. Team documents store the membership used by the dashboards. |

For example, suppose two teams each have two members and one free place. A student lists **Backend** as their skill. If Team A already has a backend member and Team B has none, Team B gets the student. Team size takes priority whenever the sizes differ.

### Selected API endpoints

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Check that the server responds. |
| `POST /api/auth/login` | Public | Exchange email and password for a session token. |
| `GET /api/auth/profile` | Signed-in user | Read the profile associated with the token. |
| `POST /api/hackathons` | Organizer | Create an event with team and registration settings. |
| `POST /api/hackathons/:id/join` | Student | Register for an eligible open event and trigger team assignment. |
| `PATCH /api/hackathons/:id/results` | Event organizer | Record winning teams after registration closes. |

Import the collection and local environment from the [Thunder Client folder](CE2/thunder-client/). Select **Hackitt Local**, sign in with the appropriate role and put the returned token in `organizerToken` or `studentToken`. Use the ID from your own event for event requests. Protected requests use `Authorization: Bearer <token>`.

## FE React frontend

| Source | Responsibility |
| --- | --- |
| [App.jsx](FE/src/App.jsx) | Tracks the user and active page, handles login and logout, and maps URL hashes to screens. |
| [Pages](FE/src/pages/) | Implements authentication, dashboards, hackathons, teams, participants, profiles and history. |
| [Shared components](FE/src/components/WorkspaceUI.jsx) | Provides reusable interface elements for the workspace pages. |
| [useWorkspaceData](FE/src/hooks/useWorkspaceData.js) | Loads data for the active section and user role. Refreshes it after successful changes. |
| [API client](FE/src/apiClient.js) | Calls the Express API with Fetch and reads the session token from `sessionStorage` for authenticated requests. |

For a code walkthrough, start with login in `App.jsx`. After the API returns a token and user, the app saves both in session storage and opens the dashboard. Follow the next data request into the custom hook and API client to see how the chosen role affects the dashboard.

## Run locally

Use Node.js 22.13+ on the 22.x line or Node.js 24 LTS, npm and a reachable MongoDB database. The commands below use PowerShell.

**Terminal 1 — API**

```powershell
git clone https://github.com/asijayetin/Hackitt.git
cd Hackitt/CE2/backend
npm ci
Copy-Item .env.example .env
```

In the new `.env`, set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a private random value. Then run:

```powershell
npm run dev
```

Open the [local health endpoint](http://localhost:5000/api/health). The expected response is `{"message":"Hackitt API is working"}`.

**Terminal 2 — React frontend** (start from the repository root)

```powershell
cd FE
npm ci
npm run dev
```

Open the URL Vite prints. In development, React calls `http://localhost:5000/api` by default. To use a different API, set `VITE_API_URL` in `FE/.env.local` and restart Vite. For deployment settings, see the [Netlify configuration](netlify.toml) and [Render blueprint](CE2/render.yaml).

### Run the original CE1 interface

With Python installed, run this command from the repository root, then open the [CE1 landing page](http://localhost:8000/Frontend/index.html).

```powershell
py -m http.server 8000 --directory CE1
```

CE1's API client points to Render. For a fully local demonstration, start the local API and set `API_URL` in [CE1/js/api.js](CE1/js/api.js) to `http://localhost:5000/api`.

### Build and preview React

From `FE/`, run `npm run build` followed by `npm run preview`. Vite writes the production files to `FE/dist/`. Netlify publishes that directory. The Render blueprint also builds the React app and starts Express. In production, React calls `https://hackitt-api.onrender.com/api` by default. Set `VITE_API_URL` before building to choose a different service.

## Suggested evaluation walkthrough

Use a local event and two separate browser sessions so both dashboards stay signed in. As an organizer, create an event with one starter team and no required skills. In the student session, register for it and open **Teams**. Return to the organizer session, refresh the event and compare the member list. Close registration, select the team for first place and save the results. Return to the student session and open **History** to see the completed event.

## Screenshot gallery

These six screenshots document the original **CE1 interface**. Select an image to open it at its original resolution.

### 1. Create a hackathon

The organizer sets the event details and team rules.

<a href="CE1/assets/screenshots/organizer-create-hackathon.png"><img src="CE1/assets/screenshots/organizer-create-hackathon.png" alt="Create a hackathon in the CE1 interface" width="100%"></a>

### 2. Browse and join events

Students can distinguish events they have joined from events still open for registration.

<a href="CE1/assets/screenshots/student-open-and-joined-hackathons.png"><img src="CE1/assets/screenshots/student-open-and-joined-hackathons.png" alt="Browse and join events in the CE1 interface" width="100%"></a>

### 3. Review registered participants

The organizer can inspect the participant roster.

<a href="CE1/assets/screenshots/organizer-registered-participants.png"><img src="CE1/assets/screenshots/organizer-registered-participants.png" alt="Review registered participants in the CE1 interface" width="100%"></a>

### 4. Inspect event teams

The organizer can review team assignments within a hackathon.

<a href="CE1/assets/screenshots/organizer-hackathons-and-assigned-teams.png"><img src="CE1/assets/screenshots/organizer-hackathons-and-assigned-teams.png" alt="Inspect event teams in the CE1 interface" width="100%"></a>

### 5. View teammates and request a change

A student can check their assignment and give a reason for requesting a different team.

<a href="CE1/assets/screenshots/student-assigned-team-and-change-request.png"><img src="CE1/assets/screenshots/student-assigned-team-and-change-request.png" alt="View teammates and request a change in the CE1 interface" width="100%"></a>

### 6. Review saved teams

The organizer can return to previously saved team rosters.

<a href="CE1/assets/screenshots/organizer-saved-teams.png"><img src="CE1/assets/screenshots/organizer-saved-teams.png" alt="Review saved teams in the CE1 interface" width="100%"></a>

