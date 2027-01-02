import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import ApplicationList from '../components/applications/ApplicationList';

import LandingPage from '../pages/public/LandingPage';
import JobsPage from '../pages/public/JobsPage';
import JobDetailsPage from '../pages/public/JobDetailsPage';
import NotFoundPage from '../pages/public/NotFoundPage';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

import JobSeekerDashboardPage from '../pages/jobSeeker/JobSeekerDashboardPage';
import RecruiterDashboardPage from '../pages/recruiter/RecruiterDashboardPage';
import JobFormPage from '../pages/recruiter/JobFormPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';

import { ROLES } from '../constants/roles';
import { ROUTES } from '../constants/routes';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.JOBS} element={<JobsPage />} />
        <Route path={ROUTES.JOB_DETAILS} element={<JobDetailsPage />} />
      </Route>

      {/* Authentication pages */}
      <Route element={<AuthLayout />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      </Route>

      {/* Protected Job Seeker routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.JOB_SEEKER]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path={ROUTES.SEEKER_DASHBOARD}
            element={<JobSeekerDashboardPage />}
          />
          <Route
            path={ROUTES.SEEKER_APPLICATIONS}
            element={<ApplicationList />}
          />
          <Route
            path={ROUTES.SEEKER_PROFILE}
            element={<Navigate to={ROUTES.SEEKER_DASHBOARD} replace />}
          />
        </Route>
      </Route>

      {/* Protected Recruiter routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.RECRUITER]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path={ROUTES.RECRUITER_DASHBOARD}
            element={<RecruiterDashboardPage />}
          />
          <Route
            path={ROUTES.RECRUITER_JOBS}
            element={<JobsPage manage />}
          />
          <Route path={ROUTES.NEW_JOB} element={<JobFormPage />} />
          <Route path={ROUTES.EDIT_JOB} element={<JobFormPage />} />
          <Route path={ROUTES.JOB_APPLICANTS} element={<ApplicationList />} />
          <Route
            path={ROUTES.RECRUITER_APPLICATIONS}
            element={<RecruiterDashboardPage applications />}
          />
          <Route
            path={ROUTES.RECRUITER_PROFILE}
            element={<Navigate to={ROUTES.RECRUITER_DASHBOARD} replace />}
          />
        </Route>
      </Route>

      {/* Protected Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
          <Route
            path={ROUTES.ADMIN_USERS}
            element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />}
          />
          <Route
            path={ROUTES.ADMIN_JOBS}
            element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />}
          />
        </Route>
      </Route>

      {/* Fallback 404 */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
