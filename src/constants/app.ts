const LIVE_API_URL = 'https://parkshare-backend-emd8.onrender.com/api/v1';
const DEV_API_URL = 'http://localhost:5000/api/v1';
const RESOLVED_API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? LIVE_API_URL : DEV_API_URL);

export const APP_CONFIG = {
  NAME: 'ParkShare',
  CONSOLE_TITLE: 'Operations Console',
  API_BASE_URL: RESOLVED_API_URL,
  WS_URL: RESOLVED_API_URL.replace(/\/api\/v1\/?$/, ''),
  REQUEST_TIMEOUT_MS: 15000,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'ps_admin_access_token',
  REFRESH_TOKEN: 'ps_admin_refresh_token',
  USER: 'ps_admin_user',
  THEME: 'ps_admin_theme',
} as const;

export const ADMIN_ROLES = ['SUPPORT', 'ADMIN', 'SUPER_ADMIN'] as const;

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  LISTINGS: '/listings',
  KYC: '/kyc',
  BOOKINGS: '/bookings',
  PAYOUTS: '/payouts',
  DISPUTES: '/disputes',
  CLAIMS: '/claims',
  COUPONS: '/coupons',
  REFERRALS: '/referrals',
  SOCIETIES: '/societies',
  CORPORATE: '/corporate',
  USERS: '/users',
  SUPPORT: '/support',
  SETTINGS: '/settings',
  AUDIT_LOGS: '/audit-logs',
} as const;
