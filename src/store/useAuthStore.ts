import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants';
import type { AdminUser, AuthTokens } from '@/types';

interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setSession: (user: AdminUser, tokens: AuthTokens) => void;
  updateUser: (user: AdminUser) => void;
  setTokens: (tokens: AuthTokens) => void;
  clearSession: () => void;
}

const loadInitial = () => {
  try {
    const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    const user = rawUser ? (JSON.parse(rawUser) as AdminUser) : null;
    return { accessToken, refreshToken, user, isAuthenticated: Boolean(accessToken && user) };
  } catch {
    return { accessToken: null, refreshToken: null, user: null, isAuthenticated: false };
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  ...loadInitial(),

  setSession: (user, tokens) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    set({ user, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, isAuthenticated: true });
  },

  updateUser: (user) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    set({ user });
  },

  setTokens: (tokens) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
    set({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      isAuthenticated: Boolean(get().user),
    });
  },

  clearSession: () => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
}));
