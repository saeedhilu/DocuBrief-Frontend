import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRightOnRectangleIcon,
  ArrowUpTrayIcon,
  Bars3Icon,
  MoonIcon,
  SunIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getInitials } from '../../utils/formatters';
import BrandLogo from '../ui/BrandLogo';
import Button from '../ui/Button';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Bars3Icon className="h-5 w-5" />
        </button>
        <div className="lg:hidden">
          <BrandLogo size="sm" />
        </div>
        <span className="hidden text-sm font-medium text-slate-500 lg:inline dark:text-slate-400">
          Workspace • {user?.organization || 'DocuBrief Cloud'}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link to="/upload">
          <Button
            size="sm"
            variant="primary"
            leftIcon={<ArrowUpTrayIcon className="h-4 w-4" />}
          >
            <span className="hidden sm:inline">Upload PDF</span>
            <span className="sm:hidden">Upload</span>
          </Button>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          {resolvedTheme === 'dark' ? (
            <SunIcon className="h-5 w-5" />
          ) : (
            <MoonIcon className="h-5 w-5" />
          )}
        </button>

        {user && (
          <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3 dark:border-slate-800">
            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {getInitials(user.name)}
              </div>
              <div className="hidden text-left md:block">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
