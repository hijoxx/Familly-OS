import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type AppName = 'default' | 'alt';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeContextValue {
  app: AppName;
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  app: AppName;
  /** Initial mode; defaults to "system" */
  defaultMode?: ThemeMode;
  /** localStorage key — keep distinct per app to allow independent prefs */
  storageKey?: string;
  /** Optional override of the storage backend (for tests/SSR) */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  children: ReactNode;
}

function readStoredMode(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  key: string,
  fallback: ThemeMode,
): ThemeMode {
  if (!storage) return fallback;
  try {
    const value = storage.getItem(key);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    /* ignore quota / privacy errors */
  }
  return fallback;
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({
  app,
  defaultMode = 'system',
  storageKey,
  storage,
  children,
}: Readonly<ThemeProviderProps>) {
  const resolvedStorage = useMemo<Pick<Storage, 'getItem' | 'setItem'> | null>(() => {
    if (storage !== undefined) return storage;
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  }, [storage]);

  const effectiveStorageKey = storageKey ?? `familyos.${app}.theme-mode`;

  const [mode, setModeState] = useState<ThemeMode>(() =>
    readStoredMode(resolvedStorage, effectiveStorageKey, defaultMode),
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: ResolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-app', app);
    root.setAttribute('data-theme', resolvedTheme);
    root.style.colorScheme = resolvedTheme;
  }, [app, resolvedTheme]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      if (resolvedStorage) {
        try {
          resolvedStorage.setItem(effectiveStorageKey, next);
        } catch {
          /* ignore quota / privacy errors */
        }
      }
    },
    [resolvedStorage, effectiveStorageKey],
  );

  const toggleMode = useCallback(() => {
    setMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({ app, mode, resolvedTheme, setMode, toggleMode }),
    [app, mode, resolvedTheme, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a <ThemeProvider>.');
  }
  return ctx;
}
