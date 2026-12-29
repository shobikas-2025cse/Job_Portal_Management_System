import MilestoneNotice from '../../components/common/MilestoneNotice';
import { ROUTES } from '../../constants/routes';

export default function RecruiterDashboardPage() {
  return (
    <MilestoneNotice
      title="Recruiter Dashboard"
      description="Job posting creation, editing, closing, and applicant review pipelines for your company listings are scheduled for the next milestone."
      plannedEndpoints={[
        'POST /api/jobs',
        'PATCH /api/jobs/:id',
        'DELETE /api/jobs/:id',
        'GET /api/applications/recruiter',
        'PATCH /api/applications/:id/status',
      ]}
      backTo={ROUTES.HOME}
      backLabel="Back to Home"
    />
  );
}
