import { useTheme } from '../../theme/themeContext';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useTheme();

  const nextTheme = theme.resolvedTheme === 'dark' ? 'light' : 'dark';
  const actionLabel = `Use ${nextTheme} theme`;

  return (
    <button
      type="button"
      data-theme-toggle
      aria-label={actionLabel}
      aria-pressed={theme.resolvedTheme === 'dark'}
      onClick={theme.toggleTheme}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center border border-line-strong px-3 font-mono text-label uppercase text-bone transition-[color,background-color,border-color] duration-micro ease-quad-out hover:border-amber hover:text-amber ${className}`}
    >
      <span>{nextTheme}</span>
    </button>
  );
}
