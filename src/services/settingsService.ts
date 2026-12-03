import { UserSettings } from '../types/settings';
import { USE_MOCK_API } from '../utils/constants';
import { apiRequest } from './api';
import { mockStore } from './mockStore';

export const settingsService = {
  async getSettings(): Promise<UserSettings> {
    if (USE_MOCK_API) {
      return mockStore.getSettings();
    }
    return apiRequest<UserSettings>('/users/me/settings/');
  },

  async updateSettings(settings: UserSettings): Promise<UserSettings> {
    if (USE_MOCK_API) {
      return mockStore.updateSettings(settings);
    }
    return apiRequest<UserSettings>('/users/me/settings/', {
      method: 'PUT',
      body: settings,
    });
  },
};
