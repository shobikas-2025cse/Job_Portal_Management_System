# HIRELE frontend

The React and Vite frontend supports job browsing, authentication, job management, job applications and role-based dashboards. See the [project README](../README.md) for local setup, variables and Vercel deployment.

Run `npm ci` and `npm run dev` in this directory. The development server proxies `/api` to the local backend on port 5000. For `npm run build`, set `VITE_API_URL` to the absolute backend URL ending in `/api`. Run `npm run lint` to check the frontend source.
