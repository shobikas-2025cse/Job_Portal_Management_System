import MilestoneNotice from '../../components/common/MilestoneNotice';

export default function JobsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <MilestoneNotice
        title="Job Listings Page"
        description="This page is reserved for the next milestone, where published opportunities will load directly from the HIRELE backend with search and filtering controls."
        plannedEndpoints={['GET /api/jobs']}
      />
    </section>
  );
}
