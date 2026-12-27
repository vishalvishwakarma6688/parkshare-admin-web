import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants';

export type ThemeMode = 'light' | 'dark';

const applyThemeAttr = (mode: ThemeMode) => {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
  }
};

const getInitialTheme = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    const mode: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    applyThemeAttr(mode);
    return mode;
  } catch {
    applyThemeAttr('light');
    return 'light';
  }
};

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: getInitialTheme(),

  setTheme: (theme) => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore storage errors
    }
    applyThemeAttr(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
}));
