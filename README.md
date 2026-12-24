<div align="center">

# ☁️ PlacementCloud

### Cloud-Based College Placement Management & Automatic Eligibility Engine

A production-style full-stack campus recruitment platform powered by **Supabase (PostgreSQL 17 + Storage + RLS)**, **Clerk Authentication (Core 3)**, **React + Vite**, and **Node.js + Express**.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_17_%2B_Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-Auth_Core_3-6C47FF?style=flat-square&logo=clerk&logoColor=white)

</div>

---

## 📌 Overview

**PlacementCloud** replaces fragmented spreadsheets and manual campus screening with a centralized, secure cloud platform for **Students**, **Placement Officers (Admin)**, and **Recruiting Companies**.

Its core innovation is a deterministic **Automatic Eligibility Filtering Engine** that evaluates every student's academic dossier against live company criteria before permitting applications—explaining *exactly* why a candidate qualifies or fails.

---

## ✨ Key Features

### ⚡ Automatic Eligibility Filtering Engine
- Evaluates **5 rules** in real time at the API layer (`server/services/eligibilityService.js`):
  1. **Branch** match (`CSE`, `ISE`, `ECE`, `ME`, `CIVIL`, `EEE`)
  2. **Cumulative CGPA** (`>= minCGPA`)
  3. **10th Standard %** (`>= minTenth`)
  4. **12th / Diploma %** (`max(12th, diploma) >= minTwelfth`)
  5. **Active Backlogs** (`<= maxBacklogs`)
- Blocks ineligible applications, duplicate submissions, and expired deadlines with HTTP `400`.
- Returns transparent pass/fail breakdowns and human-readable reasons.

### 🎓 Student Portal
- Secure sign-in/sign-up via **Clerk** (Email code, Password, Google OAuth).
- Profile builder with personal details, academic metrics, skills, projects, certifications, and dynamic **Profile Completion %**.
- **Private PDF Resume Upload** stored in **Supabase Storage** (`resumes` bucket) and served via short-lived **signed URLs**.
- Smart **Recommended Drives** filtered to 100% eligible open jobs.
- Application tracker and visual **Interview Round Timeline** (`Submitted → Aptitude → Technical → HR → Selected`).
- Real-time notification inbox and official placement status card.

### 🛡️ Admin / Placement Officer Portal
- Live analytics dashboard (**Recharts**): branch-wise placements, company selections, application funnel, and CTC distribution.
- Student directory with search, branch/CGPA/status filters, pagination, and full dossier viewer.
- Company management with public **Supabase Storage** logo uploads (`company-logos` bucket).
- Placement drive builder with configurable eligibility rules and **"View Eligible Students"** engine audit modal.
- Application shortlisting, interview round scheduling, outcome tracking, printable reports, and **CSV Export**.

### 🏢 Company Portal
- Scoped recruiter dashboard showing hosted drives, qualified applicants, and hiring pipeline status.

---

## 🏗️ Cloud Architecture

```text
React + Vite + Tailwind + Clerk (@clerk/react)
        │  Authorization: Bearer <Clerk Session JWT>
        ▼
Node.js + Express REST API (@clerk/express)
        │  JWT Verification · RBAC · Eligibility Engine · CSV Export
        ▼
Supabase (PostgreSQL 17 + Storage + RLS)
  ├── Postgres Tables: users, students, companies, jobs,
  │                    applications, interviews, notifications
  └── Storage Buckets:
        ├── resumes        (Private · PDF only · 10 MB · Signed URLs)
        └── company-logos  (Public CDN · Images · 5 MB)
```

### Security Highlights
- **Zero Secret Exposure:** Browser only uses publishable keys; `SUPABASE_SECRET_KEY` and `CLERK_SECRET_KEY` stay strictly on Express.
- **Row-Level Security (RLS):** Enabled on all 7 tables with optimized `((select auth.jwt()) ->> 'sub')` policies.
- **Database Integrity:** Foreign key cascades, `CHECK` constraints (`cgpa 0–10`, percentages `0–100`, `backlogs >= 0`), unique `(student_id, job_id)` constraint, GIN index on `eligible_branches`, and `updated_at` triggers.
- **API Hardening:** Helmet headers, strict CORS, rate limiting, and authoritative DB-backed role authorization (never trusting user-editable client metadata).

---

## 🗄️ Database Schema

| Table | Purpose |
|---|---|
| `users` | Auth identity synced with Clerk (`clerk_user_id`), role (`student` / `admin` / `company`) |
| `students` | Academic metrics, skills (`text[]`), projects & certifications (`jsonb`), private resume path |
| `companies` | Partner enterprise info, contact details, and public logo URL |
| `jobs` | Placement drives with eligibility criteria (`eligible_branches`, `min_cgpa`, `min_tenth`, `min_twelfth`, `max_backlogs`) |
| `applications` | Student-to-drive submissions with unique constraint and pipeline stage tracking |
| `interviews` | Multi-round scheduling, status (`Pending` / `Passed` / `Failed`), and evaluator remarks |
| `notifications` | Persistent read/unread alerts for drives, shortlists, interviews, and offers |

---

## 📂 Project Structure

```text
placement-cloud/
├── client/                     # React + Vite + Tailwind + @clerk/react
│   ├── src/
│   │   ├── components/common/  # Navbar, Sidebar, Footer, ProtectedRoute, StatsCard, EligibilityBadge
│   │   ├── context/            # AuthContext (Clerk → Express sync bridge)
│   │   ├── layouts/            # DashboardLayout
│   │   ├── pages/
│   │   │   ├── public/         # Landing, About/Architecture, Jobs, Companies
│   │   │   ├── auth/           # Login (<SignIn />), Register (<SignUp />)
│   │   │   ├── student/        # Dashboard, Profile, Jobs, JobDetails, Applications, Interviews, Status, Notifications
│   │   │   ├── admin/          # Dashboard, Students, Companies, Jobs, CreateJob, Applications, Interviews, Reports
│   │   │   └── company/        # CompanyDashboard
│   │   ├── services/           # api.js (Axios + Clerk Bearer token), supabase.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
│
├── server/                     # Node.js + Express + @clerk/express + @supabase/supabase-js
│   ├── config/supabase.js      # Supabase client + Storage upload & signed URL helpers
│   ├── controllers/            # auth, student, company, job, application, interview, notification, report
│   ├── middleware/             # auth (Clerk JWT + auto-sync + RBAC), upload (Multer), errorHandler
│   ├── routes/                 # REST route definitions
│   ├── services/               # eligibilityService.js, notificationService.js
│   ├── utils/mappers.js        # Postgres snake_case ↔ API camelCase mappers
│   ├── seed/seed.js            # Idempotent Supabase seed script
│   ├── server.js
│   └── .env.example
│
├── package.json                # Root helper scripts
└── README.md
```

---

## 🔌 REST API Reference

| Module | Endpoints |
|---|---|
| **Health** | `GET /api/health` |
| **Auth Sync** | `GET /api/auth/me` · `POST /api/auth/sync` · `POST /api/auth/logout` |
| **Students** | `GET /api/students` · `GET /api/students/profile/me` · `GET/PUT/DELETE /api/students/:id` · `POST /api/students/:id/resume` |
| **Companies** | `GET /api/companies` · `GET /api/companies/:id` · `POST/PUT/DELETE /api/companies/:id` |
| **Drives & Engine** | `GET /api/jobs` · `GET /api/jobs/recommended/me` · `GET /api/jobs/:id` · `GET /api/jobs/:jobId/check-eligibility/:studentId` · `GET /api/jobs/:jobId/eligible-students` · `POST/PUT/DELETE /api/jobs/:id` |
| **Applications** | `POST /api/applications` · `GET /api/applications/student/me` · `GET /api/applications/student/:studentId` · `GET /api/applications/job/:jobId` · `GET /api/applications` · `GET/PUT /api/applications/:id` |
| **Interviews** | `POST /api/interviews` · `GET /api/interviews` · `GET /api/interviews/application/:applicationId` · `PUT/DELETE /api/interviews/:id` |
| **Notifications** | `GET /api/notifications` · `PUT /api/notifications/:id/read` · `PUT /api/notifications/read-all` |
| **Reports** | `GET /api/reports/overview` · `GET /api/reports/branch` · `GET /api/reports/company` · `GET /api/reports/export-csv` |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>= 20.9.0` (required by Clerk Core 3)
- A [Supabase](https://supabase.com) project (PostgreSQL + `resumes` & `company-logos` storage buckets)
- A [Clerk](https://clerk.com) application

### 1. Clone & Install
```bash
git clone https://github.com/<your-username>/placement-cloud.git
cd placement-cloud
npm run install:all
```

### 2. Configure Environment Variables

**`server/.env`** (copy from `server/.env.example`):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...

CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

**`client/.env`** (copy from `client/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### 3. Seed Demo Data
```bash
npm run seed
```

### 4. Run Locally
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server && npm start

# Terminal 2 — React Frontend (http://localhost:5173)
cd client && npm run dev
```

Verify everything is connected via `http://localhost:5000/api/health`:
```json
{
  "integrations": {
    "supabaseConfigured": true,
    "supabaseServiceKey": true,
    "supabaseConnected": true,
    "clerkConfigured": true
  }
}
```

---

## 👥 Seeded Role Accounts

Signing up or signing in through Clerk with any of these emails auto-links the corresponding role from Supabase `public.users`:

| Role | Email | Notes |
|---|---|---|
| **Admin** | `admin@placement.com` | Full placement officer access |
| **Student (Eligible)** | `student@placement.com` | CSE · 8.4 CGPA · 85% 10th · 0 backlogs |
| **Student (Ineligible)** | `aditya.gupta@placement.com` | CSE · 6.2 CGPA · 2 backlogs (shows rejection reasons) |
| **Company** | `tcs@placement.com` | Scoped recruiter portal |

Any new email signed up via Clerk automatically gets role `student` with a newly provisioned student profile.

---

## 🌐 Deployment

- **Backend → Render:** Root Directory `server` · Build `npm install` · Start `node server.js` · Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLIENT_URL`.
- **Frontend → Vercel:** Root Directory `client` · Framework `Vite` · Build `npm run build` · Output `dist` · Add `VITE_API_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

---

## 🗺️ Future Enhancements
- Automated email/SMS alerts for upcoming interviews.
- Clerk Organizations for multi-company recruiter teams & RBAC.
- AI resume parser to auto-fill student skills and projects.
- Direct Supabase Realtime subscriptions for live notification badges.

---

## 📄 License

Distributed under the MIT License.
