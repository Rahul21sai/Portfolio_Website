import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import {
  isTheme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  type Theme,
} from './themePalette';
import { ThemeContext, type ThemeContextValue } from './themeContext';

interface ThemeState {
  resolvedTheme: Theme;
  hasManualOverride: boolean;
}

function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function readDocumentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme]);
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ThemeState>(() => {
    const stored = readStoredTheme();
    return {
      resolvedTheme: stored ?? readDocumentTheme(),
      hasManualOverride: stored !== null,
    };
  });
  const manualOverrideRef = useRef(state.hasManualOverride);

  useEffect(() => applyTheme(state.resolvedTheme), [state.resolvedTheme]);

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      if (manualOverrideRef.current) return;
      setState({
        resolvedTheme: event.matches ? 'dark' : 'light',
        hasManualOverride: false,
      });
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = state.resolvedTheme === 'dark' ? 'light' : 'dark';
    manualOverrideRef.current = true;
    setState({ resolvedTheme: nextTheme, hasManualOverride: true });
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The in-memory override remains active for this session.
    }
  }, [state.resolvedTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ ...state, toggleTheme }),
    [state, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
