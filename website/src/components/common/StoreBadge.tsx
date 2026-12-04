import React from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import { getStoreLabel } from '../../utils/formatters';

interface StoreBadgeProps {
  store: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const STORE_STYLES: Record<string, string> = {
  amazon:
    'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  noon:
    'bg-yellow-50 text-yellow-900 border-yellow-300/80 dark:bg-yellow-400/15 dark:text-yellow-200 dark:border-yellow-400/30',
  dream2000:
    'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  dubaiphone:
    'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
};

const STORE_DOT_COLORS: Record<string, string> = {
  amazon: 'bg-amber-500',
  noon: 'bg-yellow-400',
  dream2000: 'bg-rose-500',
  dubaiphone: 'bg-sky-500',
};

export const StoreBadge: React.FC<StoreBadgeProps> = ({ store, size = 'sm', className = '' }) => {
  const { lang } = usePreferences();
  const key = store.toLowerCase();
  const style =
    STORE_STYLES[key] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-obsidian-800 dark:text-slate-300 dark:border-obsidian-700';
  const dot = STORE_DOT_COLORS[key] || 'bg-slate-400';

  const sizeClasses =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[11px] gap-1'
      : size === 'md'
        ? 'px-2.5 py-1 text-xs gap-1.5'
        : 'px-2 py-0.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-md border whitespace-nowrap ${style} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} aria-hidden="true" />
      <span>{getStoreLabel(store, lang)}</span>
    </span>
  );
};
