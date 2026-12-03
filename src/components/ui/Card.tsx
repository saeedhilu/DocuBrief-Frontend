import React from 'react';
import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, padded = true }) => {
  return (
    <div
      className={clsx(
        'rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900',
        padded && 'p-5 sm:p-6',
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Card;
