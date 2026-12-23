import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

interface ResendVerificationControlProps {
  email: string;
  cooldownSeconds?: number;
  label?: string;
  variant?: 'outline' | 'primary' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
}

const ResendVerificationControl: React.FC<ResendVerificationControlProps> = ({
  email,
  cooldownSeconds = 60,
  label = 'Resend verification email',
  variant = 'outline',
  size = 'sm',
  className,
}) => {
  const { resendVerification } = useAuth();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage('Please enter your email address first.');
      return;
    }

    setSending(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await resendVerification(trimmed);
      setStatusMessage(result.message);
      setCooldown(cooldownSeconds);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to send verification email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={className}>
      <Button
        type="button"
        variant={variant}
        size={size}
        isLoading={sending}
        disabled={cooldown > 0 || !email.trim()}
        onClick={handleResend}
        leftIcon={<PaperAirplaneIcon className="h-3.5 w-3.5" />}
        className="w-full"
      >
        {cooldown > 0 ? `Resend available in ${cooldown}s` : label}
      </Button>

      {statusMessage && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
          <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default ResendVerificationControl;
