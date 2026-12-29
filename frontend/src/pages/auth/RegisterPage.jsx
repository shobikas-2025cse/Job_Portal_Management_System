import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Lock,
  Mail,
  User,
  UserSearch,
} from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { ROLES, ROLE_DEFAULT_DASHBOARD } from '../../constants/roles';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS = [
  {
    value: ROLES.JOB_SEEKER,
    title: 'Job Seeker',
    description: 'Browse openings and track your applications.',
    icon: UserSearch,
  },
  {
    value: ROLES.RECRUITER,
    title: 'Recruiter',
    description: 'Publish roles and manage incoming candidates.',
    icon: BriefcaseBusiness,
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, clearAuthError } = useAuth();

  const initialRole =
    searchParams.get('role') === ROLES.RECRUITER ? ROLES.RECRUITER : ROLES.JOB_SEEKER;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRecruiter = formData.role === ROLES.RECRUITER;

  const handleRoleSelect = (roleValue) => {
    setFormData((prev) => ({ ...prev, role: roleValue }));
    if (submitError) {
      setSubmitError('');
      clearAuthError();
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
      clearAuthError();
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    } else if (formData.name.trim().length > 60) {
      nextErrors.name = 'Full name must be at most 60 characters.';
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    setSubmitError('');

    if (!validate()) return;

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      role: formData.role,
    };

    submitting.current = true;
    setIsSubmitting(true);
    try {
      const result = await register(payload);

      navigate(ROLE_DEFAULT_DASHBOARD[result.user.role], { replace: true });
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to create your account. Please review your details and try again.'
      );
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm text-slate-600">
          Choose your role to get started with HIRELE.
        </p>
      </div>

      {submitError && (
        <Alert variant="error" title="Registration failed">
          {submitError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Role Selection Cards */}
        <fieldset className="space-y-2" disabled={isSubmitting}>
          <legend className="text-sm font-medium text-slate-700">
            I am registering as a <span className="text-rose-500">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => {
              const IconComponent = option.icon;
              const isSelected = formData.role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleRoleSelect(option.value)}
                  aria-pressed={isSelected}
                  className={[
                    'relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
                    isSelected
                      ? 'border-brand-500 bg-brand-50/60 ring-1 ring-brand-500/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60',
                  ].join(' ')}
                >
                  {isSelected && (
                    <CheckCircle2
                      className="absolute right-3 top-3 h-4 w-4 text-brand-600"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className={[
                      'mb-2 flex h-9 w-9 items-center justify-center rounded-lg',
                      isSelected
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600',
                    ].join(' ')}
                  >
                    <IconComponent className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {option.title}
                  </span>
                  <span className="mt-0.5 text-xs leading-snug text-slate-500">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">
            Admin accounts cannot be self-registered and are provisioned separately.
          </p>
        </fieldset>

        <Input
          name="name"
          type="text"
          label="Full name"
          placeholder="Enter your full name"
          autoComplete="name"
          leftIcon={User}
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
          disabled={isSubmitting}
        />

        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          leftIcon={Mail}
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
          disabled={isSubmitting}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="password"
            type="password"
            label="Password"
            placeholder="Min. 8 characters"
            autoComplete="new-password"
            leftIcon={Lock}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            helperText="At least 8 characters"
            required
            disabled={isSubmitting}
          />

          <Input
            name="confirmPassword"
            type="password"
            label="Confirm password"
            placeholder="Repeat password"
            autoComplete="new-password"
            leftIcon={Lock}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isSubmitting}
            rightIcon={ArrowRight}
          >
            Create {isRecruiter ? 'Recruiter' : 'Job Seeker'} Account
          </Button>
        </div>
      </form>

      <Alert variant="info">
        Registration submits directly to{' '}
        <code className="font-mono text-xs">POST /api/auth/register</code> with role{' '}
        <code className="font-mono text-xs">{formData.role}</code>.
      </Alert>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-semibold text-brand-600 hover:text-brand-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
