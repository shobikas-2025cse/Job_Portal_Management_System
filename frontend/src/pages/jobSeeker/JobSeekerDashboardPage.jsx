import MilestoneNotice from '../../components/common/MilestoneNotice';
import { ROUTES } from '../../constants/routes';

export default function JobSeekerDashboardPage() {
  return (
    <MilestoneNotice
      title="Job Seeker Dashboard"
      description="Your personal job search overview, submitted application tracker, and profile management views are scheduled for the next milestone."
      plannedEndpoints={[
        'GET /api/applications/my',
        'GET /api/users/profile',
        'PATCH /api/users/profile',
      ]}
      backTo={ROUTES.JOBS}
      backLabel="Browse Jobs"
    />
  );
}
