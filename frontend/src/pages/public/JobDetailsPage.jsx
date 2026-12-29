import MilestoneNotice from '../../components/common/MilestoneNotice';
import { ROUTES } from '../../constants/routes';

export default function JobDetailsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <MilestoneNotice
        title="Job Details Page"
        description="Full job descriptions, company details, and authenticated application submission will be implemented in the next milestone."
        plannedEndpoints={['GET /api/jobs/:id', 'POST /api/applications']}
        backTo={ROUTES.JOBS}
        backLabel="Back to Jobs"
      />
    </section>
  );
}
