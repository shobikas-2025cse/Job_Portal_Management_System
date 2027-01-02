/**
 * Centralized application route definitions.
 */
export const ROUTES = Object.freeze({
  // Public
  HOME: '/',
  JOBS: '/jobs',
  JOB_DETAILS: '/jobs/:id',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',

  // Job Seeker
  SEEKER_DASHBOARD: '/seeker/dashboard',
  SEEKER_APPLICATIONS: '/seeker/applications',
  SEEKER_PROFILE: '/seeker/profile',

  // Recruiter
  RECRUITER_DASHBOARD: '/recruiter/dashboard',
  RECRUITER_JOBS: '/recruiter/jobs',
  NEW_JOB: '/recruiter/jobs/new',
  EDIT_JOB: '/recruiter/jobs/:id/edit',
  JOB_APPLICANTS: '/recruiter/jobs/:jobId/applicants',
  RECRUITER_APPLICATIONS: '/recruiter/applications',
  RECRUITER_PROFILE: '/recruiter/profile',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_JOBS: '/admin/jobs',
});

export function getJobDetailsPath(id) {
  return `/jobs/${encodeURIComponent(id)}`;
}
