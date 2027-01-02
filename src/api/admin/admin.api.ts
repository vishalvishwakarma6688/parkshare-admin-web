import { API_ENDPOINTS } from '@/constants';
import type {
  AdminBooking,
  AdminDispute,
  AdminPayout,
  AdminUser,
  ApiResponse,
  AuditLogItem,
  CorporateAccountItem,
  CouponItem,
  DashboardMetrics,
  FaqItem,
  FlaggedReview,
  InsuranceClaimItem,
  PaginatedResponse,
  PendingKyc,
  PendingSpot,
  PlatformConfigItem,
  ReferralReport,
  SocietyItem,
  SupportTicketItem,
} from '@/types';
import { apiClient } from '../client';

export const adminApi = {
  getDashboard: async () => {
    const res = await apiClient.get<ApiResponse<DashboardMetrics>>(API_ENDPOINTS.ADMIN.DASHBOARD);
    return res.data;
  },

  getMetrics: async () => {
    const res = await apiClient.get<
      ApiResponse<{
        uptimeSeconds: number;
        memoryMb: { rss: number; heapUsed: number };
        websocketClients: number;
        database: { users: number; spots: number; bookings: number; societies: number; passes: number };
        timestamp: string;
      }>
    >(API_ENDPOINTS.ADMIN.METRICS);
    return res.data;
  },

  getPendingListings: async () => {
    const res = await apiClient.get<PaginatedResponse<PendingSpot>>(
      API_ENDPOINTS.ADMIN.LISTINGS_PENDING,
      { params: { limit: 50 } }
    );
    return res.data;
  },

  getAllListings: async (params: { status?: string; q?: string } = {}) => {
    const res = await apiClient.get<PaginatedResponse<PendingSpot>>(API_ENDPOINTS.ADMIN.LISTINGS, {
      params: {
        limit: 50,
        ...(params.status ? { status: params.status } : {}),
        ...(params.q ? { q: params.q } : {}),
      },
    });
    return res.data;
  },

  updateListingStatus: async (id: string, payload: { status: 'ACTIVE' | 'PAUSED' | 'REJECTED'; reason?: string }) => {
    const res = await apiClient.patch<ApiResponse<PendingSpot>>(API_ENDPOINTS.ADMIN.LISTING_STATUS(id), payload);
    return res.data;
  },

  approveListing: async (id: string) => {
    const res = await apiClient.post<ApiResponse<PendingSpot>>(API_ENDPOINTS.ADMIN.LISTING_APPROVE(id));
    return res.data;
  },

  rejectListing: async (id: string, reason: string) => {
    const res = await apiClient.post<ApiResponse<PendingSpot>>(API_ENDPOINTS.ADMIN.LISTING_REJECT(id), { reason });
    return res.data;
  },

  getPendingKyc: async () => {
    const res = await apiClient.get<PaginatedResponse<PendingKyc>>(
      API_ENDPOINTS.ADMIN.KYC_PENDING,
      { params: { limit: 50 } }
    );
    return res.data;
  },

  approveKyc: async (id: string) => {
    const res = await apiClient.post<ApiResponse<PendingKyc>>(API_ENDPOINTS.ADMIN.KYC_APPROVE(id));
    return res.data;
  },

  rejectKyc: async (id: string, note: string) => {
    const res = await apiClient.post<ApiResponse<PendingKyc>>(API_ENDPOINTS.ADMIN.KYC_REJECT(id), { note });
    return res.data;
  },

  getBookings: async (status?: string) => {
    const res = await apiClient.get<PaginatedResponse<AdminBooking>>(API_ENDPOINTS.ADMIN.BOOKINGS, {
      params: { limit: 50, ...(status ? { status } : {}) },
    });
    return res.data;
  },

  getPayouts: async (status?: string) => {
    const res = await apiClient.get<PaginatedResponse<AdminPayout>>(API_ENDPOINTS.ADMIN.PAYOUTS, {
      params: { limit: 50, ...(status ? { status } : {}) },
    });
    return res.data;
  },

  processPayout: async (id: string, payload: { status: 'PROCESSING' | 'PAID' | 'FAILED'; bankRef?: string; failureNote?: string }) => {
    const res = await apiClient.post<ApiResponse<AdminPayout>>(API_ENDPOINTS.ADMIN.PAYOUT_PROCESS(id), payload);
    return res.data;
  },

  getDisputes: async (status?: string) => {
    const res = await apiClient.get<PaginatedResponse<AdminDispute>>(API_ENDPOINTS.ADMIN.DISPUTES, {
      params: { limit: 50, ...(status ? { status } : {}) },
    });
    return res.data;
  },

  resolveDispute: async (
    id: string,
    payload: { status: 'RESOLVED' | 'REJECTED'; resolution: string; releaseToHost?: boolean; refundSeeker?: boolean }
  ) => {
    const res = await apiClient.post<ApiResponse<AdminDispute>>(API_ENDPOINTS.ADMIN.DISPUTE_RESOLVE(id), payload);
    return res.data;
  },

  getUsers: async (page = 1) => {
    const res = await apiClient.get<PaginatedResponse<AdminUser>>(API_ENDPOINTS.ADMIN.USERS, {
      params: { page, limit: 50 },
    });
    return res.data;
  },

  updateUserStatus: async (id: string, payload: { status: 'ACTIVE' | 'SUSPENDED' | 'BANNED'; reason?: string }) => {
    const res = await apiClient.patch<ApiResponse<AdminUser>>(API_ENDPOINTS.ADMIN.USER_STATUS(id), payload);
    return res.data;
  },

  getConfigs: async () => {
    const res = await apiClient.get<ApiResponse<PlatformConfigItem[]>>(API_ENDPOINTS.ADMIN.CONFIG);
    return res.data;
  },

  updateConfig: async (key: string, value: unknown, description?: string, isPublic = true) => {
    const res = await apiClient.put<ApiResponse<PlatformConfigItem>>(
      API_ENDPOINTS.ADMIN.CONFIG_BY_KEY(key),
      { value, description, isPublic }
    );
    return res.data;
  },

  getFaqs: async () => {
    const res = await apiClient.get<ApiResponse<FaqItem[]>>(API_ENDPOINTS.CONTENT.FAQ);
    return res.data;
  },

  createFaq: async (payload: { category: string; question: string; answer: string; sortOrder?: number }) => {
    const res = await apiClient.post<ApiResponse<FaqItem>>(API_ENDPOINTS.ADMIN.FAQ, payload);
    return res.data;
  },

  deleteFaq: async (id: string) => {
    const res = await apiClient.delete<ApiResponse<{ deleted: boolean }>>(API_ENDPOINTS.ADMIN.FAQ_BY_ID(id));
    return res.data;
  },

  getTickets: async (status?: string) => {
    const res = await apiClient.get<PaginatedResponse<SupportTicketItem>>(
      API_ENDPOINTS.ADMIN.SUPPORT_TICKETS,
      { params: { limit: 50, ...(status ? { status } : {}) } }
    );
    return res.data;
  },

  updateTicket: async (id: string, payload: { status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'; adminReply?: string }) => {
    const res = await apiClient.patch<ApiResponse<SupportTicketItem>>(
      API_ENDPOINTS.ADMIN.SUPPORT_TICKET_BY_ID(id),
      payload
    );
    return res.data;
  },

  getFlaggedReviews: async () => {
    const res = await apiClient.get<ApiResponse<FlaggedReview[]>>(API_ENDPOINTS.ADMIN.REVIEWS_FLAGGED);
    return res.data;
  },

  moderateReview: async (id: string, action: 'APPROVE' | 'DELETE') => {
    const res = await apiClient.patch<ApiResponse<unknown>>(API_ENDPOINTS.ADMIN.REVIEW_MODERATE(id), { action });
    return res.data;
  },

  getInsuranceClaims: async (status?: string) => {
    const res = await apiClient.get<ApiResponse<InsuranceClaimItem[]>>(API_ENDPOINTS.ADMIN.INSURANCE_CLAIMS, {
      params: status ? { status } : {},
    });
    return res.data;
  },

  updateInsuranceClaim: async (
    id: string,
    payload: { status: 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID'; adminNote?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<InsuranceClaimItem>>(
      API_ENDPOINTS.ADMIN.INSURANCE_CLAIM_BY_ID(id),
      payload
    );
    return res.data;
  },

  getAuditLogs: async (page = 1) => {
    const res = await apiClient.get<PaginatedResponse<AuditLogItem>>(API_ENDPOINTS.ADMIN.AUDIT_LOGS, {
      params: { page, limit: 50 },
    });
    return res.data;
  },

  getSocieties: async () => {
    const res = await apiClient.get<ApiResponse<SocietyItem[]>>(API_ENDPOINTS.SOCIETIES.BASE);
    return res.data;
  },

  createSociety: async (payload: {
    name: string;
    city: string;
    address: string;
    rwaContactName?: string;
    rwaContactPhone?: string;
    maxOutsideVehicles: number;
  }) => {
    const res = await apiClient.post<ApiResponse<SocietyItem>>(API_ENDPOINTS.SOCIETIES.BASE, payload);
    return res.data;
  },

  updateSociety: async (id: string, payload: { maxOutsideVehicles?: number; isPartnerApproved?: boolean }) => {
    const res = await apiClient.patch<ApiResponse<SocietyItem>>(API_ENDPOINTS.SOCIETIES.BY_ID(id), payload);
    return res.data;
  },

  getCorporateAccounts: async () => {
    const res = await apiClient.get<ApiResponse<CorporateAccountItem[]>>(API_ENDPOINTS.CORPORATE.BASE);
    return res.data;
  },

  createCorporateAccount: async (payload: {
    companyName: string;
    gstNumber?: string;
    billingEmail: string;
    monthlySeats: number;
    monthlyRate: number;
  }) => {
    const res = await apiClient.post<ApiResponse<CorporateAccountItem>>(
      API_ENDPOINTS.CORPORATE.BASE,
      payload
    );
    return res.data;
  },

  addCorporateMember: async (
    id: string,
    payload: { userId: string; employeeCode?: string; role: 'MANAGER' | 'EMPLOYEE' }
  ) => {
    const res = await apiClient.post<ApiResponse<unknown>>(API_ENDPOINTS.CORPORATE.MEMBERS(id), payload);
    return res.data;
  },

  getCoupons: async () => {
    const res = await apiClient.get<ApiResponse<CouponItem[]>>(API_ENDPOINTS.ADMIN.COUPONS);
    return res.data;
  },

  createCoupon: async (payload: {
    code: string;
    title: string;
    description?: string;
    discountType: 'FLAT' | 'PERCENT';
    discountValue: number;
    maxDiscount?: number | null;
    minOrderAmount?: number;
    applicableTo?: 'ALL' | 'HOURLY' | 'DAILY' | 'MONTHLY';
    firstBookingOnly?: boolean;
    usageLimit?: number | null;
    perUserLimit?: number;
    validTo?: string | null;
  }) => {
    const res = await apiClient.post<ApiResponse<CouponItem>>(API_ENDPOINTS.ADMIN.COUPONS, payload);
    return res.data;
  },

  updateCoupon: async (id: string, payload: Partial<CouponItem>) => {
    const res = await apiClient.patch<ApiResponse<CouponItem>>(API_ENDPOINTS.ADMIN.COUPON_BY_ID(id), payload);
    return res.data;
  },

  deleteCoupon: async (id: string) => {
    const res = await apiClient.delete<ApiResponse<{ deleted: boolean }>>(API_ENDPOINTS.ADMIN.COUPON_BY_ID(id));
    return res.data;
  },

  adjustUserPoints: async (payload: { userId: string; points: number; description: string }) => {
    const res = await apiClient.post<ApiResponse<unknown>>(API_ENDPOINTS.ADMIN.POINTS_ADJUST, payload);
    return res.data;
  },

  getReferrals: async () => {
    const res = await apiClient.get<ApiResponse<ReferralReport>>(API_ENDPOINTS.ADMIN.REFERRALS);
    return res.data;
  },
};
