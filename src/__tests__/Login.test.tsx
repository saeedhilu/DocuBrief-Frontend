import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import Login from '../pages/auth/Login';

function renderLogin() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('Login page', () => {
  it('renders DocuBrief branding and demo credentials helper', () => {
    renderLogin();
    expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Use demo credentials/i })).toBeInTheDocument();
  });

  it('fills demo credentials and signs in cleanly', async () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: /Use demo credentials/i }));

    const emailInput = screen.getByLabelText(/Work Email/i) as HTMLInputElement;
    expect(emailInput.value).toBe('alex@docubrief.ai');

    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));

    await waitFor(() => {
      expect(localStorage.getItem('docubrief_access_token')).toBeTruthy();
    });
  });

  it('shows an error alert when password is too short', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: 'user@docubrief.ai' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/at least 6 characters/i);
    });
  });
});
