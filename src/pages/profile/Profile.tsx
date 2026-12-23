import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarIcon,
  CheckBadgeIcon,
  DocumentTextIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import { documentService } from '../../services/documentService';
import { DashboardStats } from '../../types/document';
import { formatDate, formatNumber, getInitials } from '../../utils/formatters';

const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
    }
  }, [user]);

  useEffect(() => {
    documentService
      .getDashboardStats()
      .then(setStats)
      .catch(() => {
        // Optional stats until the documents API is available.
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
      showToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your DocuBrief account details have been saved.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        message: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          User Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your identity and review your verified DocuBrief account details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Identity Summary */}
        <Card className="space-y-5">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-bold text-white shadow-md">
              {getInitials(user.name)}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              {user.name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {user.role}
              </span>
              {user.isEmailVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckBadgeIcon className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-slate-400" />
              <span>Joined {formatDate(user.createdAt)}</span>
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <DocumentTextIcon className="h-3.5 w-3.5" />
                  <span>PDFs</span>
                </div>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {stats.totalDocuments}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <SparklesIcon className="h-3.5 w-3.5" />
                  <span>Tokens</span>
                </div>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {formatNumber(stats.totalTokensUsed)}
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Account Details
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Changes are persisted directly to your DocuBrief account.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <Input
              label="Email Address"
              type="email"
              value={user.email}
              disabled
              hint="Your verified email address is used for sign-in and cannot be changed directly."
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                to="/settings"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                Manage password & AI defaults →
              </Link>
              <Button type="submit" isLoading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
