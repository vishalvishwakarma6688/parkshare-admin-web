import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminShell } from '@/components/layout/AdminShell';
import { ROUTES } from '@/constants';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { BookingsPage } from '@/pages/BookingsPage';
import { CorporatePage } from '@/pages/CorporatePage';
import { CouponsPage } from '@/pages/CouponsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DisputesPage } from '@/pages/DisputesPage';
import { InsuranceClaimsPage } from '@/pages/InsuranceClaimsPage';
import { KycPage } from '@/pages/KycPage';
import { ListingsPage } from '@/pages/ListingsPage';
import { LoginPage } from '@/pages/LoginPage';
import { PayoutsPage } from '@/pages/PayoutsPage';
import { ReferralsPage } from '@/pages/ReferralsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SocietiesPage } from '@/pages/SocietiesPage';
import { SupportPage } from '@/pages/SupportPage';
import { UsersPage } from '@/pages/UsersPage';
import { useAuthStore } from '@/store';

function ProtectedShell() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  return <AdminShell />;
}

export function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={ROUTES.LOGIN}
          element={isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} replace /> : <LoginPage />}
        />

        <Route element={<ProtectedShell />}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.LISTINGS} element={<ListingsPage />} />
          <Route path={ROUTES.KYC} element={<KycPage />} />
          <Route path={ROUTES.BOOKINGS} element={<BookingsPage />} />
          <Route path={ROUTES.PAYOUTS} element={<PayoutsPage />} />
          <Route path={ROUTES.DISPUTES} element={<DisputesPage />} />
          <Route path={ROUTES.CLAIMS} element={<InsuranceClaimsPage />} />
          <Route path={ROUTES.COUPONS} element={<CouponsPage />} />
          <Route path={ROUTES.REFERRALS} element={<ReferralsPage />} />
          <Route path={ROUTES.SOCIETIES} element={<SocietiesPage />} />
          <Route path={ROUTES.CORPORATE} element={<CorporatePage />} />
          <Route path={ROUTES.USERS} element={<UsersPage />} />
          <Route path={ROUTES.SUPPORT} element={<SupportPage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
          <Route path={ROUTES.AUDIT_LOGS} element={<AuditLogsPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
