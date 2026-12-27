/**
 * Single source of truth for all ParkShare REST API endpoints used by the Admin Console.
 */
export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    CHANGE_PHONE: '/auth/change-phone',
  },
  ME: {
    PROFILE: '/me',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    METRICS: '/metrics',
    USERS: '/admin/users',
    USER_STATUS: (id: string) => `/admin/users/${id}/status`,
    LISTINGS: '/admin/listings',
    LISTINGS_PENDING: '/admin/listings/pending',
    LISTING_STATUS: (id: string) => `/admin/listings/${id}/status`,
    LISTING_APPROVE: (id: string) => `/admin/listings/${id}/approve`,
    LISTING_REJECT: (id: string) => `/admin/listings/${id}/reject`,
    KYC_PENDING: '/admin/kyc/pending',
    KYC_APPROVE: (id: string) => `/admin/kyc/${id}/approve`,
    KYC_REJECT: (id: string) => `/admin/kyc/${id}/reject`,
    BOOKINGS: '/admin/bookings',
    PAYOUTS: '/admin/payouts',
    PAYOUT_PROCESS: (id: string) => `/admin/payouts/${id}/process`,
    DISPUTES: '/admin/disputes',
    DISPUTE_RESOLVE: (id: string) => `/admin/disputes/${id}/resolve`,
    CONFIG: '/admin/config',
    CONFIG_BY_KEY: (key: string) => `/admin/config/${key}`,
    FAQ: '/admin/content/faq',
    FAQ_BY_ID: (id: string) => `/admin/content/faq/${id}`,
    SUPPORT_TICKETS: '/admin/support/tickets',
    SUPPORT_TICKET_BY_ID: (id: string) => `/admin/support/tickets/${id}`,
    REVIEWS_FLAGGED: '/admin/reviews/flagged',
    REVIEW_MODERATE: (id: string) => `/admin/reviews/${id}/moderate`,
    INSURANCE_CLAIMS: '/admin/insurance-claims',
    INSURANCE_CLAIM_BY_ID: (id: string) => `/admin/insurance-claims/${id}`,
    AUDIT_LOGS: '/admin/audit-logs',
  },
  CONTENT: {
    FAQ: '/content/faq',
  },
  SOCIETIES: {
    BASE: '/societies',
    BY_ID: (id: string) => `/societies/${id}`,
    DASHBOARD: (id: string) => `/societies/${id}/dashboard`,
  },
  CORPORATE: {
    BASE: '/corporate',
    BY_ID: (id: string) => `/corporate/${id}`,
    MEMBERS: (id: string) => `/corporate/${id}/members`,
  },
} as const;
