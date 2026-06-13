import { get, writable } from 'svelte/store';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'kern-theme';

export const themeMode = writable<ThemeMode>('system');
export const resolvedTheme = writable<ResolvedTheme>('light');

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* ignore */
  }
  return 'system';
}

function resolve(mode: ThemeMode): ResolvedTheme {
  if (mode === 'system') return systemPrefersDark() ? 'dark' : 'light';
  return mode;
}

function apply(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolve(mode);
}

let initialized = false;

export function initTheme(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const mode = readStoredMode();
  themeMode.set(mode);
  resolvedTheme.set(resolve(mode));
  apply(mode);

  // Live-update while following the system preference.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (get(themeMode) === 'system') {
      apply('system');
      resolvedTheme.set(resolve('system'));
    }
  });
}

export function setThemeMode(mode: ThemeMode): void {
  themeMode.set(mode);
  resolvedTheme.set(resolve(mode));
  apply(mode);
  try {
    if (mode === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
}

/** Flip between light and dark, committing to an explicit choice. */
export function toggleTheme(): void {
  setThemeMode(get(resolvedTheme) === 'dark' ? 'light' : 'dark');
}
