import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import AuthShell from '../../components/auth/AuthShell';
import ResendVerificationControl from '../../components/auth/ResendVerificationControl';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';

type VerifyViewState =
  | { status: 'verifying' }
  | { status: 'success'; email: string }
  | { status: 'expired'; message: string }
  | { status: 'already_used'; message: string }
  | { status: 'invalid'; message: string }
  | { status: 'manual' };

function extractErrorCode(err: unknown): string | undefined {
  if (err instanceof ApiError) return err.code;
  if (err && typeof err === 'object' && 'code' in err && typeof (err as { code?: unknown }).code === 'string') {
    return (err as { code: string }).code;
  }
  return undefined;
}

const VerifyEmail: React.FC = () => {
  const { verifyEmail } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() || '';

  const [state, setState] = useState<VerifyViewState>(() =>
    token ? { status: 'verifying' } : { status: 'manual' },
  );
  const [resendEmail, setResendEmail] = useState('');

  // Prevent React 18 StrictMode double-effect from consuming a single-use token twice.
  const attemptedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState({ status: 'manual' });
      return;
    }

    if (attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;
    setState({ status: 'verifying' });

    verifyEmail(token)
      .then((result) => {
        setState({ status: 'success', email: result.user.email });
      })
      .catch((err) => {
        const code = extractErrorCode(err);
        const message = err instanceof Error ? err.message : 'Unable to verify email address.';
        if (code === 'verification_token_expired') {
          setState({ status: 'expired', message });
        } else if (code === 'verification_token_already_used') {
          setState({ status: 'already_used', message });
        } else {
          setState({ status: 'invalid', message });
        }
      });
  }, [token, verifyEmail]);

  if (state.status === 'verifying') {
    return (
      <AuthShell>
        <div className="py-6 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <h1 className="mt-5 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Verifying your email…
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Hold on while we confirm your verification link.
          </p>
        </div>
      </AuthShell>
    );
  }

  if (state.status === 'success') {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircleIcon className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Email verified
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-white">{state.email}</span> is now verified. You can sign in to start summarizing documents.
          </p>
          <Link to="/login" className="mt-6 block">
            <Button variant="primary" className="w-full">
              Continue to sign in
            </Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  const headerConfig = {
    expired: {
      icon: ClockIcon,
      tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      title: 'Verification link expired',
      subtitle: state.message,
    },
    already_used: {
      icon: InformationCircleIcon,
      tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
      title: 'Link already used',
      subtitle:
        'This verification link has already been consumed. If your account is verified, you can sign in right away.',
    },
    invalid: {
      icon: ExclamationTriangleIcon,
      tone: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
      title: 'Invalid verification link',
      subtitle: state.message,
    },
    manual: {
      icon: EnvelopeIcon,
      tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
      title: 'Resend verification email',
      subtitle: 'Enter the email address you registered with to receive a fresh verification link.',
    },
  }[state.status];

  const Icon = headerConfig.icon;

  return (
    <AuthShell>
      <div className="text-center">
        <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${headerConfig.tone}`}>
          <Icon className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          {headerConfig.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {headerConfig.subtitle}
        </p>
      </div>

      {state.status === 'already_used' && (
        <Link to="/login" className="mt-6 block">
          <Button variant="primary" className="w-full">
            Go to sign in
          </Button>
        </Link>
      )}

      <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        <Input
          label="Email Address"
          type="email"
          placeholder="you@company.com"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
          autoComplete="email"
        />
        <ResendVerificationControl
          email={resendEmail}
          label="Send new verification link"
          variant={state.status === 'already_used' ? 'outline' : 'primary'}
          size="md"
        />
      </div>

      <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
        <Link
          to="/login"
          className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default VerifyEmail;
