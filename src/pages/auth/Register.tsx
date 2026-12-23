import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckIcon,
  EnvelopeOpenIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import AuthShell from '../../components/auth/AuthShell';
import ResendVerificationControl from '../../components/auth/ResendVerificationControl';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';

const Register: React.FC = () => {
  const { register } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [emailAlreadyExists, setEmailAlreadyExists] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const passwordChecks = useMemo(
    () => [
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'Upper & lower case letters', met: /[a-z]/.test(password) && /[A-Z]/.test(password) },
      { label: 'Includes a number or symbol', met: /[\d\W]/.test(password) },
    ],
    [password],
  );

  const strengthScore = passwordChecks.filter((c) => c.met).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmailAlreadyExists(false);
    setFieldErrors({});

    if (password.length < 8) {
      setFieldErrors({ password: ['Password must be at least 8 characters long.'] });
      return;
    }

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: ['Passwords do not match.'] });
      return;
    }

    setLoading(true);
    try {
      const result = await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });
      setRegisteredEmail(result.user.email);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'email_already_registered') {
        setEmailAlreadyExists(true);
        setError(err.message);
      } else if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else {
        setError(err instanceof Error ? err.message : 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <EnvelopeOpenIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Check your email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            We sent a single-use verification link to{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{registeredEmail}</span>.
          </p>
        </div>

        <ol className="mt-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              1
            </span>
            <span>Open the email from DocuBrief (check spam if missing).</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              2
            </span>
            <span>Click the verification link (valid for 24 hours).</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              3
            </span>
            <span>Sign in to launch your DocuBrief workspace.</span>
          </li>
        </ol>

        <ResendVerificationControl
          email={registeredEmail}
          label="Resend verification email"
          variant="outline"
          size="md"
          className="mt-6"
        />

        <div className="mt-4 text-center">
          <Link
            to="/login"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Start turning PDFs into structured AI briefs
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <p>{error}</p>
          {emailAlreadyExists && (
            <Link
              to="/login"
              className="mt-1 inline-block text-xs font-semibold underline hover:text-rose-900 dark:hover:text-rose-200"
            >
              Sign in to your existing account →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            type="text"
            placeholder="Alex"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            error={fieldErrors.first_name?.[0]}
            autoComplete="given-name"
            required
          />
          <Input
            label="Last Name"
            type="text"
            placeholder="Morgan"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            error={fieldErrors.last_name?.[0]}
            autoComplete="family-name"
          />
        </div>

        <Input
          label="Work Email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
          autoComplete="email"
          required
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password?.[0]}
            autoComplete="new-password"
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            }
          />

          {password.length > 0 && (
            <div className="mt-2.5 space-y-2">
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={clsx(
                      'h-1 rounded-full transition-colors',
                      strengthScore >= step
                        ? strengthScore === 3
                          ? 'bg-emerald-500'
                          : strengthScore === 2
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        : 'bg-slate-200 dark:bg-slate-700',
                    )}
                  />
                ))}
              </div>
              <ul className="space-y-1">
                {passwordChecks.map((rule) => (
                  <li
                    key={rule.label}
                    className={clsx(
                      'flex items-center gap-1.5 text-[11px]',
                      rule.met
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400',
                    )}
                  >
                    <CheckIcon
                      className={clsx('h-3.5 w-3.5', rule.met ? 'opacity-100' : 'opacity-30')}
                    />
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword?.[0]}
          autoComplete="new-password"
          required
        />

        <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;
