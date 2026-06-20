# AI Content Moderation Platform

A full-stack content moderation system where users submit images for automated AI-powered
policy compliance screening, with a structured appeal workflow and admin tools for policy
configuration and analytics.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB (Atlas or local)
- **AI Integration:** Anthropic Claude (vision) for image classification, with a built-in
  mock mode for development/testing without an API key
- **Auth:** JWT-based authentication with role-based access control (User / Admin)
- **Containerization:** Docker + Docker Compose

## Project Structure

```
content-moderation-platform/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection, default policy seeding
│   │   ├── controllers/   # Route logic (auth, submissions, appeals, policies, analytics)
│   │   ├── middleware/    # JWT auth, role guard, multer image upload
│   │   ├── models/        # Mongoose schemas: User, Submission, Appeal, Policy
│   │   ├── routes/        # Express routers
│   │   ├── services/      # AI classification + verdict computation logic
│   │   └── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios instance + endpoint functions
│   │   ├── components/    # Navbar, ProtectedRoute
│   │   ├── context/       # AuthContext (global login state)
│   │   ├── pages/
│   │   │   ├── user/      # Submit images, history, appeals
│   │   │   └── admin/     # Review queue, appeal queue, policy config, analytics
│   │   └── App.jsx
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## Data Model

- **User** — name, email, hashed password, role (`user` | `admin`)
- **Policy** — one document per moderation category: enabled flag, confidence threshold,
  enforcement mode (`Auto-Block` | `Flag for Review`)
- **Submission** — uploaded image, per-category AI results (result/confidence/reasoning),
  a **snapshot of the policy config** active at submission time (so later policy edits never
  retroactively change past verdicts), and the overall outcome
- **Appeal** — linked to a submission, contains user justification, status
  (`Pending` | `Accepted` | `Rejected`), and optional admin response

## Moderation Categories

Graphic Violence · Hate Symbols · Self-Harm · Extremist Propaganda · Weapons & Contraband ·
Harassment & Humiliation

## Verdict Logic

1. Each submitted image is screened against every **enabled** category.
2. A category result only counts if its confidence score meets or exceeds that category's
   configured threshold — otherwise it's treated as inconclusive.
3. If any qualifying category is set to **Auto-Block**, the submission outcome is `Blocked`.
4. Otherwise, if any qualifying category is set to **Flag for Review**, the outcome is
   `Flagged for Review`.
5. If no category qualifies, the outcome is `Approved`.

## Running with Docker (recommended)

**Prerequisites:** Docker Desktop installed and running.

1. Clone/copy this project and `cd` into the root folder.
2. Create `backend/.env` from the example file:
   ```
   cp backend/.env.example backend/.env
   ```
3. Edit `backend/.env` and fill in:
   - `MONGO_URI` — your MongoDB Atlas connection string (or local MongoDB URI)
   - `JWT_SECRET` — any long random string
   - `USE_MOCK_AI=true` to run without an Anthropic API key, or `false` + `ANTHROPIC_API_KEY=...`
     to use real Claude vision classification
4. From the project root, run:
   ```
   docker-compose up --build
   ```
5. Once both containers are running:
   - Frontend: **http://localhost:8080**
   - Backend API: **http://localhost:5000/api**

To stop: `Ctrl+C`, then `docker-compose down`.

## Running Locally (without Docker)

**Backend:**
```
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev
```
Runs on `http://localhost:5000`.

**Frontend (in a separate terminal):**
```
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.

## Environment Variables (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT auth tokens |
| `PORT` | Backend server port (default `5000`) |
| `USE_MOCK_AI` | `true` to use built-in mock classifier, `false` to call Claude API |
| `ANTHROPIC_API_KEY` | Required only when `USE_MOCK_AI=false` |

## Key Architecture Decisions

- **Policy snapshotting:** every submission stores the exact policy configuration that was
  active at screening time. This satisfies the requirement that policy changes never
  retroactively alter past verdicts, while still letting admins freely edit policies going
  forward.
- **Mock AI fallback:** the AI service layer (`services/aiModeration.js`) abstracts the
  classification call behind a single function. If the real Claude API call fails or
  `USE_MOCK_AI=true`, it transparently falls back to a mock classifier, so the rest of the
  app (verdicts, appeals, analytics) is fully testable without API costs or network
  dependency.
- **Role-based access control:** a single `protect` middleware verifies JWTs, and a
  composable `adminOnly` middleware restricts admin-only routes, keeping authorization logic
  out of individual controllers.
- **Appeal-driven overrides:** accepting an appeal directly updates the original
  `Submission.outcome` to `Approved` and flags it as `overriddenByAppeal`, so the frontend can
  always reflect current system state without needing to merge appeal and submission data
  client-side.
- **Aggregation-based analytics:** the analytics endpoint uses MongoDB aggregation pipelines
  (rather than fetching all documents and computing in JS) so the dashboard stays performant
  as submission volume grows.

## Demo Walkthrough

1. Register an account with role **Admin**, and a second account with role **User** (role
   selection is exposed on the register form for grading/demo convenience).
2. As the **User**, go to *Submit*, upload one or more images, and view the per-category
   verdict.
3. If a submission is Flagged or Blocked, go to *My History* → *File Appeal* and submit a
   justification.
4. As the **Admin**, check *Review Queue* (manual verdict overrides), *Appeals* (accept/reject
   queue), *Policies* (toggle categories, adjust thresholds, switch enforcement mode), and
   *Analytics* (submission volume, outcome/category breakdowns, appeal resolution rate, top
   users).
