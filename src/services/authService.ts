import {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '../types/auth';
import { USE_MOCK_API } from '../utils/constants';
import { apiRequest } from './api';
import { mockStore } from './mockStore';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      return mockStore.login(payload);
    }
    return apiRequest<AuthResponse>('/auth/login/', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      return mockStore.register(payload);
    }
    return apiRequest<AuthResponse>('/auth/register/', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  async updateProfile(currentUser: User, payload: UpdateProfilePayload): Promise<User> {
    if (USE_MOCK_API) {
      return mockStore.updateProfile(currentUser, payload);
    }
    return apiRequest<User>('/users/me/', {
      method: 'PATCH',
      body: payload,
    });
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    if (USE_MOCK_API) {
      return mockStore.changePassword(payload);
    }
    return apiRequest<void>('/auth/password/change/', {
      method: 'POST',
      body: payload,
    });
  },
};
