import { createContext, useContext } from 'react';
import type { Theme } from './themePalette';

export interface ThemeContextValue {
  resolvedTheme: Theme;
  hasManualOverride: boolean;
  toggleTheme(): void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be called inside ThemeProvider');
  return value;
}
