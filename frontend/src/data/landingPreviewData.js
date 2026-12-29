export const PLATFORM_HIGHLIGHTS = [
  {
    id: 'role-based',
    title: 'Role-Based Workspaces',
    description:
      'Tailored dashboards for Job Seekers, Recruiters, and Administrators with strict access control at every route.',
    icon: 'ShieldCheck',
  },
  {
    id: 'structured-hiring',
    title: 'End-to-End Application Tracking',
    description:
      'Track applications from submission to decision with duplicate-application protection and recruiter status updates.',
    icon: 'ClipboardCheck',
  },
  {
    id: 'fast-discovery',
    title: 'Focused Job Discovery',
    description:
      'Clean listings and structured role details help candidates evaluate opportunities without noise or clutter.',
    icon: 'Search',
  },
  {
    id: 'recruiter-control',
    title: 'Owner-Scoped Job Management',
    description:
      'Recruiters manage exclusively their own postings and applicants while keeping hiring pipelines organized.',
    icon: 'BriefcaseBusiness',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create your role account',
    description:
      'Register securely as a Job Seeker or Recruiter to unlock your dedicated HIRELE workspace.',
  },
  {
    step: '02',
    title: 'Discover or publish roles',
    description:
      'Candidates explore published openings while recruiters craft structured listings for their teams.',
  },
  {
    step: '03',
    title: 'Apply and review cleanly',
    description:
      'Submit single, verified applications and follow every status change inside one unified portal.',
  },
];

export const ROLE_BENEFITS = {
  job_seeker: {
    badge: 'For Job Seekers',
    title: 'Move from application to offer with clarity',
    description:
      'Built to keep your career search organized, transparent, and distraction-free.',
    points: [
      'Browse published opportunities across teams and work modes',
      'Maintain one clean profile ready for every application',
      'Automatic protection against duplicate job submissions',
      'Real-time visibility into application review statuses',
    ],
  },
  recruiter: {
    badge: 'For Recruiters',
    title: 'Run a disciplined hiring pipeline in one place',
    description:
      'Give your hiring team a crisp workspace for publishing roles and evaluating applicants.',
    points: [
      'Create, update, and close your own job postings securely',
      'Review applicants tied strictly to your company roles',
      'Update candidate statuses with clear audit consistency',
      'Keep hiring decisions structured and easy to track',
    ],
  },
};
