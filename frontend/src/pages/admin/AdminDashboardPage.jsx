import MilestoneNotice from '../../components/common/MilestoneNotice';
import { ROUTES } from '../../constants/routes';

export default function AdminDashboardPage() {
  return (
    <MilestoneNotice
      title="Admin Dashboard"
      description="Platform-wide analytics, user status moderation, and job listing governance tools are scheduled for the next milestone."
      plannedEndpoints={[
        'GET /api/admin/dashboard',
        'GET /api/admin/users',
        'PATCH /api/admin/users/:id/status',
        'GET /api/admin/jobs',
        'PATCH /api/admin/jobs/:id/status',
      ]}
      backTo={ROUTES.HOME}
      backLabel="Back to Home"
    />
  );
}
