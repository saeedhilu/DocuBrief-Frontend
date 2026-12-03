import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowUpTrayIcon,
  Cog6ToothIcon,
  DocumentDuplicateIcon,
  Squares2X2Icon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import BrandLogo from '../ui/BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItems = [
  { name: 'Dashboard', to: '/dashboard', icon: Squares2X2Icon },
  { name: 'Upload PDF', to: '/upload', icon: ArrowUpTrayIcon },
  { name: 'Documents', to: '/documents', icon: DocumentDuplicateIcon },
  { name: 'Profile', to: '/profile', icon: UserCircleIcon },
  { name: 'Settings', to: '/settings', icon: Cog6ToothIcon },
];

const SidebarContent: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => (
  <div className="flex h-full flex-col justify-between bg-white px-4 py-5 dark:bg-slate-900">
    <div>
      <div className="px-2 pb-6">
        <BrandLogo size="md" showTagline />
      </div>
      <nav aria-label="Primary navigation" className="space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
              )
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
      <p className="text-xs font-semibold text-slate-900 dark:text-white">
        Async AI Pipeline
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        PDFs are extracted, chunked, and summarized asynchronously with idempotent retry protection.
      </p>
    </div>
  </div>
);

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 flex w-72 max-w-full flex-col border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={onCloseMobile} />
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
