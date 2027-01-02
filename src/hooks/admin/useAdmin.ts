import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api';
import { QUERY_KEYS } from '@/constants';

export const useAdminDashboard = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.DASHBOARD,
    queryFn: () => adminApi.getDashboard(),
  });

export const useAdminMetrics = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.METRICS,
    queryFn: () => adminApi.getMetrics(),
    refetchInterval: 30000,
  });

export const usePendingListings = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.LISTINGS_PENDING,
    queryFn: () => adminApi.getPendingListings(),
  });

export const useAllListings = (status?: string, q?: string) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.LISTINGS_ALL(status, q),
    queryFn: () => adminApi.getAllListings({ status, q }),
  });

export const useUpdateListingStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: 'ACTIVE' | 'PAUSED' | 'REJECTED'; reason?: string }) =>
      adminApi.updateListingStatus(id, { status, reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'listings'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useApproveListing = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.approveListing(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.LISTINGS_PENDING });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useRejectListing = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.rejectListing(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.LISTINGS_PENDING });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const usePendingKyc = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.KYC_PENDING,
    queryFn: () => adminApi.getPendingKyc(),
  });

export const useApproveKyc = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.approveKyc(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.KYC_PENDING });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useRejectKyc = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => adminApi.rejectKyc(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.KYC_PENDING });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useAdminBookings = (status?: string) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.BOOKINGS(status),
    queryFn: () => adminApi.getBookings(status),
  });

export const useAdminPayouts = (status?: string) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.PAYOUTS(status),
    queryFn: () => adminApi.getPayouts(status),
  });

export const useProcessPayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: 'PROCESSING' | 'PAID' | 'FAILED'; bankRef?: string; failureNote?: string };
    }) => adminApi.processPayout(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'payouts'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useAdminDisputes = (status?: string) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.DISPUTES(status),
    queryFn: () => adminApi.getDisputes(status),
  });

export const useResolveDispute = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: 'RESOLVED' | 'REJECTED'; resolution: string; releaseToHost?: boolean; refundSeeker?: boolean };
    }) => adminApi.resolveDispute(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'disputes'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useAdminUsers = (page = 1) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.USERS(page),
    queryFn: () => adminApi.getUsers(page),
  });

export const useUpdateUserStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: 'ACTIVE' | 'SUSPENDED' | 'BANNED'; reason?: string }) =>
      adminApi.updateUserStatus(id, { status, reason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
};

export const useAdminConfigs = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.CONFIG,
    queryFn: () => adminApi.getConfigs(),
  });

export const useUpdateConfig = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value, description }: { key: string; value: unknown; description?: string }) =>
      adminApi.updateConfig(key, value, description),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.CONFIG }),
  });
};

export const useAdminFaqs = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.FAQS,
    queryFn: () => adminApi.getFaqs(),
  });

export const useCreateFaq = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createFaq,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.FAQS }),
  });
};

export const useDeleteFaq = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteFaq(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.FAQS }),
  });
};

export const useAdminTickets = (status?: string) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.TICKETS(status),
    queryFn: () => adminApi.getTickets(status),
  });

export const useUpdateTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminReply }: { id: string; status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'; adminReply?: string }) =>
      adminApi.updateTicket(id, { status, adminReply }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'tickets'] }),
  });
};

export const useFlaggedReviews = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.FLAGGED_REVIEWS,
    queryFn: () => adminApi.getFlaggedReviews(),
  });

export const useModerateReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'APPROVE' | 'DELETE' }) =>
      adminApi.moderateReview(id, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.FLAGGED_REVIEWS }),
  });
};

export const useInsuranceClaims = (status?: string) =>
  useQuery({
    queryKey: [...QUERY_KEYS.ADMIN.CLAIMS, { status: status ?? 'ALL' }],
    queryFn: () => adminApi.getInsuranceClaims(status),
  });

export const useUpdateInsuranceClaim = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      adminNote,
    }: {
      id: string;
      status: 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID';
      adminNote?: string;
    }) => adminApi.updateInsuranceClaim(id, { status, adminNote }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.CLAIMS });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
    },
  });
};

export const useAuditLogs = (page = 1) =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.AUDIT_LOGS(page),
    queryFn: () => adminApi.getAuditLogs(page),
  });

export const useSocieties = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.SOCIETIES,
    queryFn: () => adminApi.getSocieties(),
  });

export const useCreateSociety = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createSociety,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.SOCIETIES }),
  });
};

export const useUpdateSociety = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { maxOutsideVehicles?: number; isPartnerApproved?: boolean } }) =>
      adminApi.updateSociety(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.SOCIETIES }),
  });
};

export const useCorporateAccounts = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.CORPORATE,
    queryFn: () => adminApi.getCorporateAccounts(),
  });

export const useCreateCorporateAccount = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createCorporateAccount,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.CORPORATE }),
  });
};

export const useAddCorporateMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { userId: string; employeeCode?: string; role: 'MANAGER' | 'EMPLOYEE' };
    }) => adminApi.addCorporateMember(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.CORPORATE }),
  });
};

export const useAdminCoupons = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.COUPONS,
    queryFn: () => adminApi.getCoupons(),
  });

export const useCreateCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createCoupon,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.COUPONS }),
  });
};

export const useUpdateCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof adminApi.updateCoupon>[1] }) =>
      adminApi.updateCoupon(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.COUPONS }),
  });
};

export const useDeleteCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteCoupon(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.COUPONS }),
  });
};

export const useAdjustUserPoints = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.adjustUserPoints,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
};

export const useAdminReferrals = () =>
  useQuery({
    queryKey: QUERY_KEYS.ADMIN.REFERRALS,
    queryFn: () => adminApi.getReferrals(),
  });
