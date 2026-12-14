# JobTrack — Job Application Management System

A full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) SaaS application built for students, fresh graduates, and job seekers to track job applications, schedule interviews, and monitor recruitment analytics.

Developed as a technical assessment project for the **Software Developer Intern** role at **Frigga Cloud Labs**.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Folder Structure](#folder-structure)
6. [Installation & Setup](#installation--setup)
7. [Environment Configuration](#environment-configuration)
8. [MongoDB Atlas Configuration](#mongodb-atlas-configuration)
9. [Running the Application](#running-the-application)
10. [API Documentation](#api-documentation)
11. [Screenshots](#screenshots)
12. [Testing Documentation](#testing-documentation)
13. [AI Development Tooling & Code0 Documentation](#ai-development-tooling--code0-documentation)
14. [Known Limitations](#known-limitations)

---

## Problem Statement

Job seekers and fresh graduates frequently apply to dozens of internships and full-time positions across multiple portals. Managing application statuses, interview dates, preparation notes, and conversion metrics in scattered spreadsheets leads to missed follow-ups and poor visibility into recruitment progress. **JobTrack** centralizes the entire job search workflow into a clean, responsive SaaS dashboard backed by REST APIs and MongoDB Atlas.

---

## Features

- **Authentication & User Data Isolation**
  - Real JWT + `bcryptjs` registration (`/register`) and login (`/login`) pages.
  - Protected frontend routes and Express `Bearer` token middleware (`GET /api/auth/me`).
  - Per-user application scoping in MongoDB Atlas so each user only accesses their own records.
- **Executive Dashboard**
  - Real-time KPI cards: Total Applications, Applied, Assessment, Interview, Selected, and Rejected.
  - Monthly Application Activity bar chart & Application Status Distribution donut chart (Recharts).
  - Recent Applications quick-view list & chronological Upcoming Interviews list.
  - One-click **Quick Add Application** modal.
- **Applications Management**
  - Full CRUD (Create, Read, Update, Delete) and detailed inspection drawer/modal.
  - Live search by company name, job role, or location.
  - Filter by Status (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`, `Withdrawn`) and Job Type (`Full-time`, `Internship`, `Part-time`, `Contract`, `Freelance`, `Remote`).
  - Sort by application date (newest/oldest) and server-side pagination.
  - Client-side and server-side validation for required fields, dates, enums, and `http(s)://` URLs.
- **Interview Management**
  - Dedicated Upcoming Interviews and Completed Interviews views.
  - Schedule or reschedule interview date & time, update status, and record interview format notes & preparation topics.
- **Analytics & Insights**
  - Interview Conversion Rate, Selection Rate, and Completed Interviews metrics.
  - Recharts visualizations for Monthly Application Trends, Status Distribution, and Job Type Distribution—computed directly from stored records.
- **Settings & Data Management**
  - Persisted display preferences (density, date format, default rows per page), theme preferences (Light, Dark, System), and default application options.
  - Live backend/database health indicator and real data export (CSV and JSON).

---

## Technology Stack

**Frontend (`frontend/`)**
- React.js 18 + Vite 6
- JavaScript (ES6+)
- React Router DOM v7
- Axios (centralized API service with error normalization)
- Recharts (interactive data visualization)
- Lucide React (consistent iconography)
- CSS3 (custom SaaS design system with responsive layout & dark mode)

**Backend (`backend/`)**
- Node.js + Express.js (MVC architecture)
- JavaScript (ES6+ ESM)
- Mongoose ODM
- `bcryptjs` & `jsonwebtoken` (JWT authentication)
- `dotenv` & `cors`

**Database**
- MongoDB Atlas (with an explicit, separated `DEV_FALLBACK=true` non-persistent memory mode when `MONGO_URI` is not yet configured)

---

## System Architecture

```text
+-----------------------------------+        HTTP / JSON (Axios)        +------------------------------------+
|       Frontend (React + Vite)     | <-------------------------------> |    Backend (Node.js + Express)     |
|                                   |     CORS: CLIENT_ORIGIN           |                                    |
| - Pages: Dashboard, Applications, |                                   | - Routes: /api/health,             |
|   Interviews, Analytics, Settings |                                   |           /api/applications/*      |
| - Context: Settings, Toast        |                                   | - Middleware: Validation, Error    |
| - Service: src/services/api.js    |                                   | - Controllers & Services (MVC)     |
+-----------------------------------+                                   +-----------------+------------------+
                                                                                          |
                                                                                          | Mongoose ODM
                                                                                          v
                                                                        +------------------------------------+
                                                                        |          MongoDB Atlas             |
                                                                        |     (process.env.MONGO_URI)        |
                                                                        |   Collection: applications         |
                                                                        +------------------------------------+
```

---

## Folder Structure

```text
jobtrack-mern/
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       └── dashboard.png
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── applicationController.js
│   │   ├── middleware/
│   │   │   ├── errorMiddleware.js
│   │   │   └── validateApplication.js
│   │   ├── models/
│   │   │   └── Application.js
│   │   ├── routes/
│   │   │   ├── applicationRoutes.js
│   │   │   └── healthRoutes.js
│   │   ├── services/
│   │   │   └── applicationService.js
│   │   └── utils/
│   │       ├── ApiError.js
│   │       ├── asyncHandler.js
│   │       └── constants.js
│   └── tests/
│       └── api.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── applications/
        │   │   ├── ApplicationDetailModal.jsx
        │   │   └── ApplicationFormModal.jsx
        │   ├── common/
        │   │   ├── ConfirmModal.jsx
        │   │   ├── EmptyState.jsx
        │   │   ├── LoadingSpinner.jsx
        │   │   ├── StatCard.jsx
        │   │   └── StatusBadge.jsx
        │   ├── interviews/
        │   │   └── InterviewScheduleModal.jsx
        │   └── layout/
        │       ├── AppLayout.jsx
        │       ├── Header.jsx
        │       └── Sidebar.jsx
        ├── context/
        │   ├── SettingsContext.jsx
        │   └── ToastContext.jsx
        ├── pages/
        │   ├── AnalyticsPage.jsx
        │   ├── ApplicationsPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── InterviewsPage.jsx
        │   └── SettingsPage.jsx
        ├── services/
        │   └── api.js
        └── utils/
            ├── constants.js
            └── validation.js
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ (tested with Node.js v26.15.0 and npm 11.21.3)
- **MongoDB Atlas** account and cluster URI

### 1. Clone the repository

```bash
git clone <your-repo-url> jobtrack-mern
cd jobtrack-mern
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

> **Windows Note:** `frontend/package.json` includes a Rollup WebAssembly override (`@rollup/wasm-node`) so Vite builds cleanly even on Windows systems where Application Control blocks native `.node` addons.

---

## Environment Configuration

Never commit `.env` files or database credentials to GitHub. Use the provided `.env.example` templates.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
DEV_FALLBACK=false
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## MongoDB Atlas Configuration

1. Log in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your current IP address (or `0.0.0.0/0` for development).
4. Click **Connect -> Drivers**, copy the connection string, and replace `<username>`, `<password>`, and the database name (`jobtrack`) inside `backend/.env` as `MONGO_URI`.
5. Set `DEV_FALLBACK=false` in `backend/.env` so the server enforces a real MongoDB Atlas connection on startup.
6. Verify connection via `GET /api/health` (`database.mode: "atlas"`, `database.connected: true`).

> **Separated Development Mode:** When `MONGO_URI` is not yet configured and `DEV_FALLBACK=true` is explicitly set in `backend/.env`, the backend runs in an isolated in-memory mode (data resets on server restart) and displays a prominent banner in the UI.

---

## Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
# or for production mode:
npm start
```

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

All responses follow a consistent JSON structure:
- **Success:** `{ "success": true, "message": "...", "data": ... }`
- **Error:** `{ "success": false, "message": "...", "errors": [...] }`

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check API health and database mode/connection (public) | `200` |
| `POST` | `/api/auth/register` | Create a new user account and return JWT + user profile | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Authenticate user credentials and return JWT + user profile | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Return authenticated user profile (`Authorization: Bearer <token>`) | `200`, `401` |
| `GET` | `/api/applications` | List user's applications (`search`, `status`, `jobType`, `sort`, `page`, `limit`) | `200`, `401`, `503` |
| `GET` | `/api/applications/stats` | Aggregated user KPI counts, charts data, rates, recent apps, upcoming interviews | `200`, `401`, `503` |
| `GET` | `/api/applications/:id` | Retrieve a single user-owned application by MongoDB ObjectId | `200`, `400`, `401`, `404` |
| `POST` | `/api/applications` | Create a new job application for the signed-in user | `201`, `400`, `401` |
| `PUT` | `/api/applications/:id` | Update user-owned application details or interview schedule/prep notes | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/applications/:id` | Delete a user-owned application by ID | `200`, `400`, `401`, `404` |

### Example `POST /api/applications` Request Body

```json
{
  "companyName": "Frigga Cloud Labs",
  "jobRole": "Software Developer Intern",
  "location": "Remote",
  "jobType": "Internship",
  "applicationDate": "2026-12-10",
  "status": "Interview",
  "salary": "$1,500/mo",
  "description": "Full stack MERN engineering internship",
  "applicationUrl": "https://friggacloudlabs.example.com/careers",
  "interviewDate": "2026-12-20T10:30:00.000Z",
  "notes": "Submitted portfolio and GitHub repositories"
}
```

---

## Screenshots

### Dashboard Overview
![JobTrack Dashboard](docs/screenshots/dashboard.png)

*(Add additional screenshots of Applications, Interviews, Analytics, Settings, and Postman tests in `docs/screenshots/` after connecting your MongoDB Atlas cluster.)*

---

## Testing Documentation

### 1. Automated Backend API & Schema Tests

Run the Node.js built-in test suite (`backend/tests/api.test.js`):

```bash
cd backend
npm test
```

**Verified Test Cases (9/9 passing):**
1. `GET /api/health` returns `200` and operational DB status without auth.
2. `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me` validate inputs, reject duplicate emails (`409`) and invalid credentials (`401`), and return signed JWTs without leaking password hashes.
3. Protected `/api/applications/*` routes reject missing or invalid Bearer tokens with `401`.
4. `POST /api/applications` creates a valid application and enforces per-user data isolation (`User B` receives `0` records and `404` on `User A`'s IDs).
5. `POST /api/applications` rejects invalid payloads (missing required fields, invalid URL, invalid status) with HTTP `400` and field-level error array.
6. `GET /api/applications` supports search by company/role, status filter, jobType filter, date sorting (`oldest`/`newest`), and pagination.
7. `PUT` and `DELETE /api/applications/:id` update records, schedule interviews, recalculate `GET /api/applications/stats`, and delete records cleanly.
8. Invalid MongoDB ObjectId parameters return `400` and unknown routes return `404`.
9. Mongoose `Application` and `User` schemas enforce required fields, email formatting, and `http(s)://` URL validation.

### 2. Frontend Production Build Verification

```bash
cd frontend
npm run build
```

Verified clean Vite bundle generation (`dist/`) with split vendor, chart, and icon chunks and zero build errors.

### 3. End-to-End Browser Workflow Verification

Verified interactively against running backend (`:5000`) and frontend (`:5173`) servers in development memory mode (`DEV_FALLBACK=true`):
- Dashboard KPI cards, Recharts charts, Recent Applications, and Upcoming Interviews.
- Form validation (empty required fields and invalid URL rejected inline).
- Full Create, View Details, Search, Status Filter, Edit, Interview Scheduling + Notes/Prep, Analytics rates & charts, Settings theme toggle (Dark/Light), browser reload persistence, and Delete confirmation modal.

### 4. Postman Manual Checklist (For MongoDB Atlas Verification)

After configuring `MONGO_URI` in `backend/.env`:
1. `GET http://localhost:5000/api/health` -> verify `database.mode === "atlas"` and `connected === true`.
2. `POST http://localhost:5000/api/applications` -> create record, confirm `201`.
3. `GET http://localhost:5000/api/applications` -> verify record returned from Atlas.
4. Restart backend server -> `GET http://localhost:5000/api/applications` -> confirm persistence in MongoDB Atlas.
5. Test `400` on invalid ID (`/api/applications/123`) and `404` on non-existent ObjectId.

---

## AI Development Tooling & Code0 Documentation

This codebase was scaffolded, implemented, and tested using **Antigravity**. The **Code0 VS Code Extension** was not invoked inside VS Code during this automated build session; below is the transparent Antigravity development log plus a structured template for documenting your Code0 VS Code extension reviews inside VS Code.

### Antigravity Build & Verification Log

| Activity | Tool Used | Summary & Independent Verification |
| :--- | :--- | :--- |
| Full-Stack Architecture & Backend MVC | Antigravity | Designed separated `backend/` and `frontend/` folders, Mongoose `Application` schema, validation middleware, centralized error handling, and REST endpoints; verified with 7/7 passing tests in `backend/tests/api.test.js`. |
| React + Vite SaaS Frontend & Charts | Antigravity | Built responsive dark-navy sidebar layout, Dashboard, Applications, Interviews, Analytics (Recharts), and Settings pages; resolved Windows Application Control native `.node` blocking via `@rollup/wasm-node` override and verified `vite build`. |
| End-to-End Browser QA & Layout Fix | Antigravity (Browser Subagent) | Executed full CRUD, validation, search/filter, interview scheduling, dark mode, reload persistence, and delete tests in headless Chromium; caught and fixed horizontal table overflow at `1280x800`. |

### Code0 VS Code Extension Activity Log (Run in VS Code)

Use the Code0 VS Code extension inside VS Code for the following 5 review activities and record each actual interaction below:

1. **Project Architecture Review**
   - *Task performed:* Review separation of frontend/backend, MVC layers, and Mongoose schema design.
   - *Prompt used:* `"Review the MVC folder structure in backend/src and state management in frontend/src for scalability and separation of concerns."`
   - *How Code0 assisted:* *(Record Code0 suggestions here after running in VS Code)*
   - *What was independently verified:* *(Record files/tests checked)*
   - *Final outcome:* *(Record changes applied)*
2. **React Component Development**
   - *Task performed:* Review `ApplicationFormModal.jsx` and `ApplicationsPage.jsx` accessibility and state updates.
   - *Prompt used:* `"Review ApplicationFormModal.jsx for form validation edge cases, keyboard accessibility, and clean React hook usage."`
   - *How Code0 assisted:* *(Record Code0 output)*
   - *What was independently verified:* *(Record manual UI verification)*
   - *Final outcome:* *(Record outcome)*
3. **Express API Implementation**
   - *Task performed:* Audit `applicationController.js`, `validateApplication.js`, and `errorMiddleware.js`.
   - *Prompt used:* `"Check Express error handling, HTTP status codes, and query parameter sanitization in backend/src."`
   - *How Code0 assisted:* *(Record Code0 output)*
   - *What was independently verified:* *(Record `npm test` / Postman results)*
   - *Final outcome:* *(Record outcome)*
4. **MongoDB Integration & Debugging**
   - *Task performed:* Verify `config/db.js` and `models/Application.js` connection and schema indexes against MongoDB Atlas.
   - *Prompt used:* `"Review config/db.js and models/Application.js for MongoDB Atlas connection reliability and index efficiency."`
   - *How Code0 assisted:* *(Record Code0 output)*
   - *What was independently verified:* *(Record Atlas connection test in `/api/health`)*
   - *Final outcome:* *(Record outcome)*
5. **Code Quality & Validation Review**
   - *Task performed:* Final check for duplicated logic, credential safety, and CORS restrictions.
   - *Prompt used:* `"Audit backend and frontend for hardcoded secrets, input validation gaps, and CORS configuration."`
   - *How Code0 assisted:* *(Record Code0 output)*
   - *What was independently verified:* *(Record `git status` and `.gitignore` check)*
   - *Final outcome:* *(Record outcome)*

---

## Known Limitations

1. **MongoDB Atlas Verification Pending User Credentials:** No MongoDB Atlas URI (`MONGO_URI`) was present in the build environment. All runtime verification was performed against the separated `DEV_FALLBACK=true` in-memory mode; live MongoDB Atlas persistence across backend restarts must be verified after configuring your Atlas URI in `backend/.env`.
2. **Single-User Workspace:** In accordance with project requirements, there is no user authentication or multi-tenant account system.
3. **Pagination Export Scope:** Settings CSV/JSON export fetches up to the API's maximum page limit of `100` records per request.
