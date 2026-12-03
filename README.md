# Baxter Building

Baxter Building is a superhero mission command platform for S.H.I.E.L.D. It provides separate admin and hero portals, hero approvals, mission creation and assignment, workload monitoring, conflict detection, and status tracking.

## Features

- Separate **Admin** and **Hero** roles with protected routes
- Hero enlistment and director approval workflow
- Hero profiles, codenames, expertise, abilities, and clearance levels
- Mission creation, assignment, recall, and status updates
- Best-fit hero suitability matching
- Mission conflict and double-booking prevention
- Hero recovery and mission workload tracking
- Email notifications through SMTP
- JWT-based authentication

## Tech Stack

### Frontend

- React 19
- React Router
- Vite
- Tailwind CSS
- Axios
- Lucide React

### Backend

- Node.js
- Express
- MongoDB and Mongoose
- JSON Web Tokens
- bcrypt
- Nodemailer
- Multer

## Project Structure

```text
Baxter_Building/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── data/
    │   ├── pages/
    │   └── utils/
    ├── .env.example
    └── package.json
```

## Prerequisites

- Node.js and npm
- MongoDB, local or hosted
- An SMTP account for notification emails

## Installation

From the repository root, install dependencies for both applications:

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

## Environment Configuration

### Backend

Copy the example environment file and replace the placeholder values:

```powershell
cd backend
Copy-Item .env.example .env
```

Configure [backend/.env.example](backend/.env.example):

```dotenv
MONGODB_URI=<mongodb_connection_string>
PORT=5000
JWT_SECRET=<random_string_of_32_characters>
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
NAME=<admin_name>
EMAIL=<admin_email>
PASSWD=<admin_password>
SMTP_HOST=<smtp_host>
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<smtp_username>
SMTP_PASSWORD=<smtp_password>
SMTP_FROM=<sender_email>
```

The backend uses `NAME`, `EMAIL`, and `PASSWD` to seed or identify the initial admin account. Keep `JWT_SECRET` private and use a strong random value in production.

### Frontend

Copy the example environment file:

```powershell
cd frontend
Copy-Item .env.example .env
```

Configure [frontend/.env.example](frontend/.env.example):

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Start the backend:

```powershell
cd backend
npm start
```

The API runs at `http://localhost:5000` by default.

Start the frontend in a second terminal:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in a browser.

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm start` | Runs the API server with Node watch mode |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint |

## API Overview

The frontend currently uses these main API areas:

| Area | Base path |
| --- | --- |
| Authentication and users | `/api/users` |
| Admin functions | `/api/admin` |
| Hero functions | `/api/hero` |

Protected API requests require a bearer token stored by the frontend in `localStorage`.

## Development Notes

- CORS is configured through `FRONTEND_URL`.
- The frontend stores the session token under `baxter_token`.
- MongoDB must be reachable before the backend can finish starting.
- SMTP settings are required for email notification workflows.
