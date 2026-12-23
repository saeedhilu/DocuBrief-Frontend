import {
  AuthResponse,
  BackendUser,
  ChangePasswordPayload,
  LoginPayload,
  mapBackendUser,
  RegisterPayload,
  RegisterResult,
  ResendVerificationResult,
  UpdateProfilePayload,
  User,
  VerifyEmailResult,
} from '../types/auth';
import { apiRequest } from './api';

interface BackendTokenPayload {
  access_token: string;
  user: BackendUser;
}

interface BackendUserEnvelope {
  message?: string;
  user: BackendUser;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResult> {
    const response = await apiRequest<BackendUserEnvelope>('/accounts/register/', {
      method: 'POST',
      auth: false,
      body: {
        email: payload.email,
        password: payload.password,
        first_name: payload.firstName,
        last_name: payload.lastName ?? '',
      },
    });
    return {
      message:
        response.message ||
        'Account created. Please check your email to verify your address.',
      user: mapBackendUser(response.user),
    };
  },

  async verifyEmail(token: string): Promise<VerifyEmailResult> {
    const response = await apiRequest<BackendUserEnvelope>('/accounts/verify/', {
      method: 'POST',
      auth: false,
      body: { token },
    });
    return {
      message: response.message || 'Email verified successfully.',
      user: mapBackendUser(response.user),
    };
  },

  async resendVerification(email: string): Promise<ResendVerificationResult> {
    return apiRequest<ResendVerificationResult>('/accounts/verify/resend/', {
      method: 'POST',
      auth: false,
      body: { email },
    });
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiRequest<BackendTokenPayload>('/accounts/login/', {
      method: 'POST',
      auth: false,
      body: payload,
    });
    return {
      token: response.access_token,
      user: mapBackendUser(response.user),
    };
  },

  async refreshSession(): Promise<AuthResponse> {
    const response = await apiRequest<BackendTokenPayload>('/accounts/token/refresh/', {
      method: 'POST',
      auth: false,
      retryOnAuthFailure: false,
    });
    return {
      token: response.access_token,
      user: mapBackendUser(response.user),
    };
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiRequest<BackendUserEnvelope>('/accounts/me/', {
      method: 'GET',
      auth: true,
    });
    return mapBackendUser(response.user);
  },

  async logout(): Promise<void> {
    await apiRequest<{ message: string }>('/accounts/logout/', {
      method: 'POST',
      auth: false,
      retryOnAuthFailure: false,
    });
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const response = await apiRequest<BackendUserEnvelope>('/accounts/me/', {
      method: 'PATCH',
      auth: true,
      body: {
        first_name: payload.firstName,
        last_name: payload.lastName ?? '',
      },
    });
    return mapBackendUser(response.user);
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await apiRequest<{ message: string }>('/accounts/password/change/', {
      method: 'POST',
      auth: true,
      body: {
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
      },
    });
  },
};
