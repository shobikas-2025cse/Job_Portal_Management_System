# HIRELE

HIRELE is a MERN job portal. Visitors browse published jobs. Job seekers register, sign in, apply with a résumé, and track application status. Recruiters manage their own postings, review applicants, download résumés, and see application counts.

## Stack and architecture

- `frontend/` uses React, Vite, Tailwind CSS, React Router, and Axios. Vercel serves the built SPA and rewrites deep links to its entry page.
- `backend/` uses Node.js, Express, Mongoose, JWT, bcrypt, and Zod. The browser sends Bearer tokens to the Render API. The API enforces role and ownership checks.
- MongoDB Atlas M0 stores users, jobs and applications. GridFS stores private résumé files in the same database. See the [API contract](docs/API_CONTRACT.md).

## Local setup

Use Node.js 26.x and npm. Start local MongoDB or use a development Atlas database. Set the backend values below in your shell or an untracked `backend/.env` for local development. Use a distinct database and a randomly generated signing secret.

| Runtime | Variable | Example or purpose |
| --- | --- | --- |
| Backend | `MONGODB_URI` | `<your development MongoDB URI>` |
| Backend | `JWT_SECRET` | `<your randomly generated signing secret>` |
| Backend | `CLIENT_URL` | `http://localhost:5173` |
| Backend | `PORT` | `5000` by default |
| Frontend | `VITE_API_URL` | Optional for dev with the default Vite proxy. For local production builds use `http://localhost:5000/api`. |

In one terminal, run `npm ci` and `npm run dev` in `backend/`. In a second terminal, run `npm ci` and `npm run dev` in `frontend/`. Open `http://localhost:5173`. Run `npm run lint` in `frontend/` and `node --test jobs.test.js applications.test.js` in `backend/`. The backend tests use disposable databases on local MongoDB port 27017.

Register separate Job Seeker and Recruiter accounts through the UI for a demo, then publish a test job with the recruiter and apply with the seeker. Admin registration is disabled and the admin screen is reserved for future functionality. Use synthetic data for public demos.

## Free-tier deployment

1. Make the intended revision available on the Git remote or other source linked to the hosting projects. Select `feature/job-management` for both projects until you choose a release branch.
2. Create an Atlas Free (M0) cluster and a database user with `readWrite` access to the application database. Copy the Atlas driver connection string and specify the database name in it. Put the URI only in Render. [Atlas setup](https://www.mongodb.com/docs/atlas/getting-started/)
3. Create a Render **Web Service** with the **Free** instance type and Node runtime. Set Root Directory to `backend`, Build Command to `npm ci --omit=dev`, Start Command to `npm start`, and Health Check Path to `/api/health`. Under **Connect → Outbound**, copy the service's outbound CIDR ranges into Atlas Network Access. If the initial build starts before Atlas access is configured, redeploy after adding the ranges. [Render web services](https://render.com/docs/web-services) · [Outbound IP ranges](https://render.com/docs/outbound-ip-addresses)
4. Set the Render variables below. If the Vercel production domain is still pending, set `CLIENT_URL` after Vercel assigns it and deploy the updated Render settings.
5. Import the same repository into Vercel on Hobby for eligible use. Set Root Directory to `frontend`, Framework Preset to **Vite**, Node.js Version to **26.x**, Install Command to `npm ci`, Build Command to `npm run build`, and Output Directory to `dist`. Add `VITE_API_URL` to the deployment environment before building. Set **Production Branch** to `feature/job-management` if that is the branch you intend to deploy to the stable domain. The checked-in `frontend/vercel.json` supports browser refreshes and direct links. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
6. Open `https://<render-service>.onrender.com/api/health` and confirm HTTP 200 with `success: true` and `database: "Connected"`. Open the Vercel URL and refresh directly on `/jobs` and a protected dashboard. Register and sign in with both roles, verify session restoration and sign out. Publish a test job, apply with a synthetic résumé, and change its status as the recruiter. Confirm the applicant and owning recruiter can download the résumé and an unauthenticated request gets HTTP 401.

### Hosted environment variables

| Host | Variable | Value |
| --- | --- | --- |
| Render | `NODE_ENV` | `production` |
| Render | `NODE_VERSION` | `26` |
| Render | `MONGODB_URI` | `<Atlas driver URI including the application database name>` |
| Render | `JWT_SECRET` | `<random signing secret from a secure generator>` |
| Render | `CLIENT_URL` | `https://<vercel-project>.vercel.app` (exact origin, no trailing slash) |
| Vercel | `VITE_API_URL` | `https://<render-service>.onrender.com/api` |

Render provides `PORT` and `RENDER` automatically. The app trusts the single ingress proxy hop on Render for IP-based request limits. Production expects configuration from the hosting environment. `VITE_API_URL` is public and embedded at build time. Redeploy Vercel when it changes. Preview URLs use different origins, so use the configured stable production domain for end-to-end checks. [Render Node versions](https://render.com/docs/node-version)

### Free-tier and storage constraints

- Render Free sleeps after 15 minutes of inactivity. A cold request can take about a minute. Open the health URL before a timed demo. The service filesystem is ephemeral, and quotas and usage policies apply. [Render Free](https://render.com/docs/free)
- Atlas M0 has a 512 MB storage limit including indexes. GridFS résumé files count toward that quota. Résumés are limited to 5 MiB per upload and downloaded as authenticated attachments. Validation checks structure and format. Malware scanning is outside the current implementation. Interrupted writes can require the reconciliation described in the API contract. [Atlas M0 limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)
- Vercel Hobby is for personal or non-commercial use under its terms. All three services have free-tier usage limits. [Vercel terms](https://vercel.com/legal/terms)
