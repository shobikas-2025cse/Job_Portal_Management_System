/**
 * User roles defined in docs/API_CONTRACT.md.
 * Self-registration supports only JOB_SEEKER and RECRUITER.
 * ADMIN accounts must be provisioned securely on the backend.
 */
export const ROLES = Object.freeze({
  JOB_SEEKER: 'job_seeker',
  RECRUITER: 'recruiter',
  ADMIN: 'admin',
});

export const REGISTERABLE_ROLES = Object.freeze([
  ROLES.JOB_SEEKER,
  ROLES.RECRUITER,
]);

export const ROLE_LABELS = Object.freeze({
  [ROLES.JOB_SEEKER]: 'Job Seeker',
  [ROLES.RECRUITER]: 'Recruiter',
  [ROLES.ADMIN]: 'Admin',
});

export const ROLE_DEFAULT_DASHBOARD = Object.freeze({
  [ROLES.JOB_SEEKER]: '/seeker/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
});
