import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import JobData from '../../components/jobs/JobData';
import { ROUTES, getJobDetailsPath } from '../../constants/routes';
import { ROLES } from '../../constants/roles';
import {
  HOW_IT_WORKS_STEPS,
  PLATFORM_HIGHLIGHTS,
  ROLE_BENEFITS,
} from '../../data/landingPreviewData';

const HIGHLIGHT_ICONS = {
  ShieldCheck,
  ClipboardCheck,
  Search,
  BriefcaseBusiness,
};

export default function LandingPage() {
  const [activeRoleTab, setActiveRoleTab] = useState(ROLES.JOB_SEEKER);
  const activeBenefit = ROLE_BENEFITS[activeRoleTab];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-hero-glow border-b border-slate-100">
        <div className="bg-subtle-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,white,transparent)]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7 space-y-7">
              <Badge variant="blue" icon={Sparkles}>
                HIRELE Recruitment Platform
              </Badge>

              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem]">
                Find the right role.
                <br />
                <span className="text-brand-600">Hire with confidence.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A modern, structured job portal connecting ambitious job seekers with
                verified recruiters. Built for clear discovery, streamlined applications,
                and role-based hiring management.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link to={ROUTES.REGISTER}>
                  <Button size="lg" rightIcon={ArrowRight} className="w-full sm:w-auto">
                    Create Free Account
                  </Button>
                </Link>
                <Link to={ROUTES.JOBS}>
                  <Button
                    variant="outline"
                    size="lg"
                    leftIcon={Search}
                    className="w-full sm:w-auto"
                  >
                    Browse Jobs
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Job Seeker &amp; Recruiter accounts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Protected role dashboards
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  REST API-first architecture
                </span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-brand-100 bg-white p-5 shadow-elevated sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">Latest jobs</p>
                    <p className="text-xs text-slate-500">
                      Recently posted opportunities
                    </p>
                  </div>
                  <Badge variant="slate">Published</Badge>
                </div>

                <div className="mt-4 space-y-3">
                  <JobData params={{ limit: 3 }}>
                    {({ jobs }) => jobs.length === 0 ? (
                      <p className="py-6 text-sm text-slate-500">No published jobs yet. Check back soon.</p>
                    ) : jobs.map((item) => (
                        <Link to={getJobDetailsPath(item._id)} key={item._id}
                          className="block [overflow-wrap:anywhere] rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/10 text-brand-700">
                                <Building2 className="h-4 w-4" aria-hidden="true" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {item.title}
                                </p>
                                <p className="text-xs text-slate-500">{item.companyName}</p>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-brand-700 ring-1 ring-brand-100">
                              {item.workplaceType}
                            </span>
                          </div>
                          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{item.location}</span>
                          </div>
                        </Link>
                      ))}
                  </JobData>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-xs text-brand-800">
                  <span className="font-medium">
                    Search by title, company or skill
                  </span>
                  <Link
                    to={ROUTES.JOBS}
                    className="font-semibold text-brand-700 hover:underline shrink-0 ml-2"
                  >
                    Browse all
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="blue">Platform Capabilities</Badge>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything structured for modern hiring
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Designed around clean separation of concerns between candidates, recruiters,
            and platform administrators.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_HIGHLIGHTS.map((feature) => {
            const IconComponent = HIGHLIGHT_ICONS[feature.icon] || ShieldCheck;
            return (
              <Card key={feature.id} hover padding="md" className="flex flex-col">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-100 bg-slate-50/60"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="slate">Simple Workflow</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How HIRELE works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Three focused steps keep job seekers and recruiters aligned from day one.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-600/20">
                  {item.step}
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Benefits Toggle Section */}
      <section
        id="for-roles"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <Badge variant="blue">Built For Both Sides</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Purpose-built workspaces for every role
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              Choose the account type that fits your goal. Switch below to preview what
              Job Seekers and Recruiters get with HIRELE.
            </p>

            <div
              className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1"
              role="tablist"
              aria-label="Account role benefits"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeRoleTab === ROLES.JOB_SEEKER}
                onClick={() => setActiveRoleTab(ROLES.JOB_SEEKER)}
                className={[
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all',
                  activeRoleTab === ROLES.JOB_SEEKER
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900',
                ].join(' ')}
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                Job Seekers
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeRoleTab === ROLES.RECRUITER}
                onClick={() => setActiveRoleTab(ROLES.RECRUITER)}
                className={[
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all',
                  activeRoleTab === ROLES.RECRUITER
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900',
                ].join(' ')}
              >
                <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                Recruiters
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card padding="lg" className="border-brand-100 bg-gradient-to-br from-white to-brand-50/40">
              <Badge variant="blue">{activeBenefit.badge}</Badge>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                {activeBenefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {activeBenefit.description}
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {activeBenefit.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 rounded-xl bg-white p-3.5 text-sm text-slate-700 ring-1 ring-slate-200/70"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={`${ROUTES.REGISTER}?role=${activeRoleTab}`}>
                  <Button rightIcon={ArrowRight}>
                    Register as {activeRoleTab === ROLES.RECRUITER ? 'Recruiter' : 'Job Seeker'}
                  </Button>
                </Link>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="outline">Sign in to existing account</Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-blue-600 px-6 py-14 text-center text-white shadow-elevated sm:px-12 lg:py-16">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-300/20 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-2xl space-y-5">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to get started with HIRELE?
            </h2>
            <p className="text-base text-brand-100">
              Create your Job Seeker or Recruiter account today and step into a cleaner,
              smarter hiring experience.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <Link to={ROUTES.REGISTER}>
                <Button variant="white" size="lg" rightIcon={ArrowRight}>
                  Create Account
                </Button>
              </Link>
              <Link to={ROUTES.LOGIN}>
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-white hover:bg-white/15 hover:text-white"
                >
                  Sign in
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
