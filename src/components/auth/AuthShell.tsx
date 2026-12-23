import React from 'react';
import { BoltIcon, DocumentCheckIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import BrandLogo from '../ui/BrandLogo';

interface AuthShellProps {
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: DocumentCheckIcon,
    title: 'Decision-ready summaries',
    description: 'Executive briefs, key takeaways, and action items extracted from dense PDFs.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Verified, session-backed security',
    description: 'Email ownership checks paired with rotating HttpOnly JWT sessions.',
  },
  {
    icon: BoltIcon,
    title: 'Built for async workflows',
    description: 'Upload once and track progress cleanly while PostgreSQL keeps state consistent.',
  },
];

const AuthShell: React.FC<AuthShellProps> = ({ children }) => {
  return (
    <div className="grid min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 lg:grid-cols-12">
      {/* Left Brand Panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" aria-hidden="true">
                <path
                  d="M7 4.5C7 3.94772 7.44772 3.5 8 3.5H13.5858C13.851 3.5 14.1054 3.60536 14.2929 3.79289L17.7071 7.20711C17.8946 7.39464 18 7.649 18 7.91421V19.5C18 20.0523 17.5523 20.5 17 20.5H8C7.44772 20.5 7 20.0523 7 19.5V4.5Z"
                  fill="currentColor"
                  fillOpacity="0.95"
                />
                <path d="M9.75 11H15.25" stroke="#4F46E5" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M9.75 14H15.25" stroke="#4F46E5" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M9.75 17H13" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight">
              Docu<span className="text-indigo-400">Brief</span>
            </span>
          </div>

          <h2 className="mt-12 max-w-md text-3xl font-bold leading-tight tracking-tight text-white">
            Turn dense documents into clear, actionable briefs.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
            Securely upload reports, contracts, and research papers—get structured summaries in minutes.
          </p>

          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-indigo-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Single-use email verification • Rotating session cookies • PostgreSQL-backed
        </p>
      </aside>

      {/* Right Auth Card Area */}
      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandLogo size="lg" showTagline />
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthShell;
