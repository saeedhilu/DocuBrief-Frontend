import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import VerifyEmail from '../pages/auth/VerifyEmail';
import { authService } from '../services/authService';
import { ApiError } from '../services/api';

function renderWithRouter(initialEntry: string) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

describe('Auth & Email Verification Flows', () => {
  beforeEach(() => {
    vi.spyOn(authService, 'refreshSession').mockRejectedValue(
      new ApiError('No session', 401, { code: 'invalid_refresh_token' }),
    );
  });

  it('shows check-your-email screen after successful registration', async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, 'register').mockResolvedValueOnce({
      message: 'Account created. Please check your email to verify your address.',
      user: {
        id: 'u1',
        name: 'Alice Smith',
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
        isEmailVerified: false,
        emailVerifiedAt: null,
        role: 'Member',
        createdAt: new Date().toISOString(),
      },
    });

    renderWithRouter('/register');

    await user.type(await screen.findByLabelText(/first name/i), 'Alice');
    await user.type(screen.getByLabelText(/last name/i), 'Smith');
    await user.type(screen.getByLabelText(/work email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Str0ng!Pass#2026');
    await user.type(screen.getByLabelText(/confirm password/i), 'Str0ng!Pass#2026');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /resend verification email/i })).toBeInTheDocument();
  });

  it('shows resend verification banner when login returns email_not_verified', async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, 'login').mockRejectedValueOnce(
      new ApiError('Please verify your email address before signing in.', 403, {
        code: 'email_not_verified',
      }),
    );
    const resendSpy = vi.spyOn(authService, 'resendVerification').mockResolvedValueOnce({
      message: 'If an unverified account exists for this email address, a verification link has been sent.',
    });

    renderWithRouter('/login');

    await user.type(await screen.findByLabelText(/work email/i), 'unverified@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Str0ng!Pass#2026');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/verify your email to continue/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /resend verification email/i }));
    await waitFor(() => {
      expect(resendSpy).toHaveBeenCalledWith('unverified@example.com');
    });
  });

  it('logs in verified user and redirects to dashboard', async () => {
    const user = userEvent.setup();
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      token: 'access-jwt-123',
      user: {
        id: 'u1',
        name: 'Alice Smith',
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
        isEmailVerified: true,
        emailVerifiedAt: new Date().toISOString(),
        role: 'Member',
        createdAt: new Date().toISOString(),
      },
    });

    renderWithRouter('/login');

    await user.type(await screen.findByLabelText(/work email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Str0ng!Pass#2026');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument();
    expect(loginSpy).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'Str0ng!Pass#2026',
    });
  });

  it('verifies token from URL once and shows success state', async () => {
    const verifySpy = vi.spyOn(authService, 'verifyEmail').mockResolvedValueOnce({
      message: 'Email verified successfully.',
      user: {
        id: 'u1',
        name: 'Alice Smith',
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
        isEmailVerified: true,
        emailVerifiedAt: new Date().toISOString(),
        role: 'Member',
        createdAt: new Date().toISOString(),
      },
    });

    renderWithRouter('/verify-email?token=valid-token-123');

    expect(await screen.findByText(/^email verified$/i)).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
    expect(verifySpy).toHaveBeenCalledTimes(1);
    expect(verifySpy).toHaveBeenCalledWith('valid-token-123');
  });

  it('shows expired state with resend option when token is expired', async () => {
    vi.spyOn(authService, 'verifyEmail').mockRejectedValueOnce(
      new ApiError('The verification token has expired. Please request a new one.', 400, {
        code: 'verification_token_expired',
      }),
    );

    renderWithRouter('/verify-email?token=expired-token');

    expect(await screen.findByText(/verification link expired/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send new verification link/i })).toBeInTheDocument();
  });

  it('does not call refreshSession on mount when no session hint exists', async () => {
    const refreshSpy = vi.spyOn(authService, 'refreshSession');
    renderWithRouter('/login');
    expect(await screen.findByLabelText(/work email/i)).toBeInTheDocument();
    expect(refreshSpy).not.toHaveBeenCalled();
  });
});
