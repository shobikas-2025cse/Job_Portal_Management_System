# HIRELE — Frontend

Frontend application for **HIRELE – Job Portal Management System**, built with React, Vite, JavaScript, Tailwind CSS, React Router, Axios, and Lucide React icons.

## Current Milestone

- Project scaffolded and dependencies configured inside `frontend/`
- Reusable blue-and-white UI component system (`src/components/`)
- Separate public, authentication, and authenticated dashboard layouts (`src/layouts/`)
- Centralized Axios API client and contract-aligned service modules (`src/services/`)
- Authentication context and role-based protected routes (`src/context/`, `src/routes/`)
- Implemented pages:
  - **Landing Page** (`/`)
  - **Login Page** (`/login`)
  - **Registration Page** (`/register`) with Job Seeker / Recruiter selection
- Reserved milestone placeholder routes (no fake data or unimplemented behavior):
  - Jobs Listing (`/jobs`), Job Details (`/jobs/:id`)
  - Job Seeker Dashboard (`/seeker/dashboard`)
  - Recruiter Dashboard (`/recruiter/dashboard`)
  - Admin Dashboard (`/admin/dashboard`)

## Folder Structure

```text
frontend/
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── common/          # BrandLogo, Button, Input, Card, Badge, Alert, PageLoader, MilestoneNotice
    │   └── navigation/      # Navbar, Footer
    ├── constants/           # roles.js, routes.js
    ├── context/             # AuthContext.jsx
    ├── data/                # landingPreviewData.js (isolated static UI preview content)
    ├── hooks/               # useAuth.js
    ├── layouts/             # PublicLayout, AuthLayout, DashboardLayout
    ├── pages/
    │   ├── admin/           # AdminDashboardPage.jsx
    │   ├── auth/            # LoginPage.jsx, RegisterPage.jsx
    │   ├── jobSeeker/       # JobSeekerDashboardPage.jsx
    │   ├── public/          # LandingPage.jsx, JobsPage.jsx, JobDetailsPage.jsx, NotFoundPage.jsx
    │   └── recruiter/       # RecruiterDashboardPage.jsx
    ├── routes/              # AppRoutes.jsx, ProtectedRoute.jsx
    └── services/            # api.js, authService.js, jobService.js, applicationService.js, userService.js, adminService.js
```

## API Contract Alignment

Login and registration return a Bearer token. Refresh verifies it with GET /api/auth/me. Signing out clears the local token.

Copy `.env.example` to `.env` if you need to override the API base URL:

```bash
VITE_API_URL=http://127.0.0.1:5000/api
```

## Scripts

```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Create production build in dist/
npm run lint     # Run ESLint
npm run preview  # Preview production build
```
