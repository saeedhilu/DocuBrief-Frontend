import { UserSettings } from '../types/settings';
import { apiRequest } from './api';

export const settingsService = {
  async getSettings(): Promise<UserSettings> {
    return apiRequest<UserSettings>('/users/me/settings/');
  },

  async updateSettings(settings: UserSettings): Promise<UserSettings> {
    return apiRequest<UserSettings>('/users/me/settings/', {
      method: 'PUT',
      body: settings,
    });
  },
};
