import React, { useEffect, useState } from 'react';
import ErrorState from '../../components/data/ErrorState';
import LoadingSkeleton from '../../components/data/LoadingSkeleton';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../hooks/useToast';
import { authService } from '../../services/authService';
import { settingsService } from '../../services/settingsService';
import { SummaryStyle } from '../../types/document';
import { ThemeMode, UserSettings } from '../../types/settings';
import { SUMMARY_STYLE_OPTIONS } from '../../utils/constants';

const Settings: React.FC = () => {
  const { setTheme } = useTheme();
  const { showToast } = useToast();

  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await settingsService.getSettings();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingPrefs(true);
    try {
      const saved = await settingsService.updateSettings(settings);
      setSettings(saved);
      setTheme(saved.theme);
      showToast({
        type: 'success',
        title: 'Preferences saved',
        message: 'Your DocuBrief pipeline and display defaults were updated.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        message: err instanceof Error ? err.message : 'Could not update settings.',
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast({
        type: 'success',
        title: 'Password updated',
        message: 'Your account password was changed successfully.',
      });
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure default AI summarization behavior, appearance, and account security.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton variant="table" rows={4} />
      ) : error || !settings ? (
        <ErrorState
          message={error || 'Unable to load workspace settings.'}
          onRetry={loadSettings}
        />
      ) : (
        <div className="space-y-6">
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Summarization & Display Preferences
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              These defaults apply automatically whenever you upload a new PDF.
            </p>

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Default Summary Style"
                  value={settings.defaultSummaryStyle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultSummaryStyle: e.target.value as SummaryStyle,
                    })
                  }
                  options={SUMMARY_STYLE_OPTIONS.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                />

                <Select
                  label="Interface Theme"
                  value={settings.theme}
                  onChange={(e) => {
                    const nextTheme = e.target.value as ThemeMode;
                    setSettings({ ...settings, theme: nextTheme });
                    setTheme(nextTheme);
                  }}
                  options={[
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'system', label: 'System Default' },
                  ]}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={settings.ocrFallbackEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, ocrFallbackEnabled: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      OCR Fallback by Default
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Run optical character recognition automatically on image-only PDF pages.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-3 dark:border-slate-700/70">
                  <input
                    type="checkbox"
                    checked={settings.autoRetryTransientErrors}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        autoRetryTransientErrors: e.target.checked,
                      })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Automatic Exponential Backoff Retries
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Automatically retry transient AI provider rate limits up to 3 attempts.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-3 dark:border-slate-700/70">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) =>
                      setSettings({ ...settings, emailNotifications: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Summary Completion Notifications
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Receive alerts when long multi-chunk PDF summarization jobs finish.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex justify-end">
                <Button type="submit" isLoading={savingPrefs}>
                  Save Preferences
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Security & Password
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Update your account password to keep your document workspace secure.
            </p>

            {passwordError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="outline" isLoading={savingPassword}>
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Settings;
