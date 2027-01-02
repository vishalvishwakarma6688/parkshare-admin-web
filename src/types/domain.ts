export type UserRole = 'SEEKER' | 'HOST' | 'BOTH' | 'SUPPORT' | 'ADMIN' | 'SUPER_ADMIN';

export interface AdminUser {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  trustLevel: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED' | 'DELETED';
  pointsBalance?: number;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresAt: string;
}

export interface DashboardMetrics {
  users: { total: number };
  spots: { active: number; pendingApproval: number };
  kyc: { pending: number };
  bookings: { total: number };
  disputes: { open: number };
  payouts: { pending: number };
  revenue: {
    gmv: number;
    commissionEarned: number;
    serviceFeesEarned: number;
    currency: string;
  };
}

export interface PendingSpot {
  id: string;
  title: string;
  societyName?: string | null;
  tower?: string | null;
  spotNumber?: string | null;
  address: string;
  city: string;
  type: string;
  vehicleSize: string;
  hasEv: boolean;
  instantBook: boolean;
  photos: string[];
  rules: string[];
  ownershipProofUrl?: string | null;
  societyDeclaration: boolean;
  status: string;
  createdAt: string;
  host?: AdminUser;
  pricing?: { hourly?: number | null; daily?: number | null; monthly?: number | null; deposit: number } | null;
}

export interface PendingKyc {
  id: string;
  type: string;
  maskedNumber?: string | null;
  documentUrl?: string | null;
  status: string;
  createdAt: string;
  user?: AdminUser;
}

export interface AdminBooking {
  id: string;
  bookingCode: string;
  bookingType: string;
  startTime: string;
  endTime: string;
  status: string;
  totalAmount: number;
  commission: number;
  hostPayout: number;
  spot?: { id: string; title: string; city: string };
  seeker?: AdminUser;
  vehicle?: { plateNo: string; type: string };
}

export interface AdminPayout {
  id: string;
  amount: number;
  fee: number;
  netAmount: number;
  mode: string;
  status: 'REQUESTED' | 'PROCESSING' | 'PAID' | 'FAILED';
  destination?: string | null;
  bankRef?: string | null;
  failureNote?: string | null;
  requestedAt: string;
  paidAt?: string | null;
  host?: AdminUser;
}

export interface AdminDispute {
  id: string;
  reason: string;
  description?: string | null;
  evidence: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
  resolution?: string | null;
  createdAt: string;
  booking?: { id: string; bookingCode: string; totalAmount: number };
  raiser?: AdminUser;
}

export interface PlatformConfigItem {
  key: string;
  value: unknown;
  description?: string | null;
  isPublic: boolean;
  updatedAt?: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SupportTicketItem {
  id: string;
  ticketCode: string;
  category: string;
  subject: string;
  message: string;
  priority: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  adminReply?: string | null;
  createdAt: string;
  user?: AdminUser;
}

export interface FlaggedReview {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  reviewer?: { id: string; name?: string | null };
  reviewee?: { id: string; name?: string | null };
}

export interface AuditLogItem {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: string | null;
  ipAddress?: string | null;
  createdAt: string;
  actor?: { id: string; name?: string | null; role?: string } | null;
}

export interface InsuranceClaimItem {
  id: string;
  claimCode: string;
  incidentType: 'SCRATCH' | 'DENT' | 'THEFT' | 'THIRD_PARTY_DAMAGE';
  description: string;
  evidence: string[];
  claimAmount: number;
  policyRef?: string | null;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID';
  adminNote?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
  booking?: { id: string; bookingCode: string } | null;
  claimant?: AdminUser | null;
}

export interface SocietyItem {
  id: string;
  name: string;
  city: string;
  address: string;
  rwaContactName?: string | null;
  rwaContactPhone?: string | null;
  maxOutsideVehicles: number;
  isPartnerApproved: boolean;
  createdAt?: string;
  _count?: { spots?: number };
}

export interface CorporateAccountItem {
  id: string;
  companyName: string;
  gstNumber?: string | null;
  billingEmail: string;
  monthlySeats: number;
  monthlyRate: number;
  createdAt?: string;
  _count?: { members?: number };
}

export interface CouponItem {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  discountType: 'FLAT' | 'PERCENT';
  discountValue: number;
  maxDiscount?: number | null;
  minOrderAmount: number;
  applicableTo: 'ALL' | 'HOURLY' | 'DAILY' | 'MONTHLY';
  firstBookingOnly: boolean;
  usageLimit?: number | null;
  usedCount: number;
  perUserLimit: number;
  validFrom: string;
  validTo?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ReferralReport {
  summary: {
    total: number;
    rewarded: number;
    pending: number;
    totalRewardedAmount: number;
  };
  items: Array<{
    id: string;
    referralCode: string;
    rewardType: string;
    rewardAmount: number;
    status: 'PENDING' | 'REWARDED' | 'CANCELLED';
    createdAt: string;
    rewardedAt?: string | null;
    referrer?: AdminUser | null;
    referred?: AdminUser | null;
  }>;
}
