# Baxter Building

Baxter Building is a superhero mission-command prototype: heroes can enlist, an administrator can review applicants, and role-specific command portals provide a starting point for mission management.

## Project status

The repository is split across frontend and backend branches. The current `feat/auth-and-hero-registration` branch contains the React frontend; the Express/MongoDB API is on the separate `backend` branch and is not integrated with the frontend yet.

The current frontend is a demo, not production authentication:

- Login and hero registration use browser `localStorage` and seeded mock data.
- The login form accepts any non-empty password for a recognized demo account; registration does not send its password to a server.
- Portal navigation and role guards work, but several mission and roster screens are placeholders.
- `src/api/axios.js` is configured, but the current auth flow does not call it. Its Bearer-token header also does not match the backend's cookie-based authentication.

Do not use the mock frontend or the backend branch as a production-ready identity or authorization system.

## Frontend

### Requirements

- Node.js and npm

### Run locally

From the `Baxter_Building` directory:

```bash
npm install
npm run dev
```

Vite prints the local URL when the development server starts (normally `http://localhost:5173`).

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### Frontend routes and demo flow

| Route | Access | Description |
| --- | --- | --- |
| `/login` | Public | Tactical login and hero enlistment |
| `/admin` | Admin | Admin command portal shell |
| `/hero` | Approved hero | Hero operative portal shell |

Newly enlisted heroes are stored locally with `PENDING` status and cannot use the hero portal until approved in the demo data. The login page also includes quick-access buttons for the admin, Iron Man, and Spider-Man demo profiles.

The frontend API client uses `VITE_API_URL` when set; otherwise, it targets `http://localhost:5000/api`. This setting alone does not connect the current mock login or registration flow to the backend.

## Backend branch

The backend implementation is on the `backend` branch. It uses Express, MongoDB/Mongoose, bcrypt, and JWTs stored in HTTP-only cookies.

To inspect or run that branch:

```bash
git fetch origin
git switch backend
cd backend
npm install
```

Create a `backend/.env` file and configure the following values:

| Variable | Purpose |
| --- | --- |
| `PORT` | Port for the Express server |
| `FRONTEND_URL` | Allowed frontend origin for CORS, e.g. `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `NAME`, `EMAIL`, `PASSWD` | Bootstrap credentials accepted by `POST /api/admin` |

Start the backend with:

```bash
npm start
```

The backend's `start` script runs `node --watch server.js`. The server exposes `GET /` as a basic health response.

### Backend API routes

All routes below are defined on the `backend` branch. Admin function routes require an authenticated admin cookie; hero routes require an authenticated hero cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/users/register` | Register a user account |
| `POST` | `/api/users/login` | Log in and set the auth cookie |
| `POST` | `/api/users/logout` | Clear the auth cookie |
| `GET` | `/api/users/me` | Read the authenticated user ID |
| `POST` | `/api/admin` | Bootstrap an admin using the configured bootstrap credentials |
| `POST` | `/api/admin/login` | Log in as an admin |
| `POST` | `/api/admin/logout` | Clear the admin auth cookie |
| `GET` | `/api/admin/func/pending-requests` | List user accounts awaiting hero approval |
| `POST` | `/api/admin/func/verify-hero` | Promote a user account to hero |
| `POST` | `/api/admin/func/create-mission` | Create a mission |
| `GET` | `/api/admin/func/hero-list` | Find available heroes for requested abilities |
| `GET` | `/api/admin/func/mission-list` | List pending missions |
| `PATCH` | `/api/admin/func/assign-heroes` | Assign heroes to a mission |
| `PATCH` | `/api/admin/func/update-details` | Update admin account details |
| `GET` | `/api/hero` | Return the hero test response |
| `POST` | `/api/hero/complete-details` | Create a hero profile |
| `PATCH` | `/api/hero/update-details` | Update hero details |
| `POST` | `/api/hero/complete-mission` | Mission completion route placeholder |

The backend login uses an HTTP-only `token` cookie. When calling it from a browser on a different origin, requests need credentials enabled and the backend's `FRONTEND_URL` must match the frontend origin.

## Branch overview

- `main` — repository baseline.
- `frontend` — initial React/Vite frontend work.
- `chore/frontend-setup-theme` — frontend structure, styling, and shared UI foundation.
- `feat/auth-and-hero-registration` — current frontend branch with local demo auth, hero enlistment, and guarded portal routes.
- `backend` — separate Express/MongoDB API and authentication scaffolding.

The frontend and backend branches have not yet been combined into a single working application.

## Main frontend structure

```text
src/
  api/          Axios client configuration
  components/   Shared layout, auth guard, and UI
  context/      Local demo authentication and roster state
  data/         Seed hero and ability data
  pages/        Login and enlistment screen
  App.jsx       Frontend routes and portal shells
```
