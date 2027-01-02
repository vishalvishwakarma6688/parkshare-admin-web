import {
  AlertTriangle,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  FileCheck2,
  Gift,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Moon,
  ScrollText,
  Settings,
  ShieldAlert,
  Sun,
  Tag,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '@/constants';
import { useAdminDashboard, useAdminSocket, useLogout } from '@/hooks';
import { useAuthStore, useThemeStore } from '@/store';
import { AdminProfileModal } from './AdminProfileModal';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function AdminShell() {
  const user = useAuthStore((s) => s.user);
  const { theme, toggleTheme } = useThemeStore();
  const logout = useLogout();
  const dashboard = useAdminDashboard();
  const { connected, alerts, dismissAlert } = useAdminSocket();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const metrics = dashboard.data?.data;

  const navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [{ to: ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'Operations',
      items: [
        { to: ROUTES.LISTINGS, label: 'Listing Queue', icon: MapPin, badge: metrics?.spots.pendingApproval },
        { to: ROUTES.KYC, label: 'KYC Reviews', icon: FileCheck2, badge: metrics?.kyc.pending },
        { to: ROUTES.BOOKINGS, label: 'Bookings', icon: CalendarCheck },
        { to: ROUTES.PAYOUTS, label: 'Payouts', icon: Wallet, badge: metrics?.payouts.pending },
        { to: ROUTES.DISPUTES, label: 'Disputes', icon: AlertTriangle, badge: metrics?.disputes.open },
        { to: ROUTES.CLAIMS, label: 'Insurance Claims', icon: ShieldAlert },
        { to: ROUTES.COUPONS, label: 'Promo Coupons', icon: Tag },
        { to: ROUTES.REFERRALS, label: 'Referrals', icon: Gift },
      ],
    },
    {
      label: 'Platform',
      items: [
        { to: ROUTES.USERS, label: 'Users', icon: Users },
        { to: ROUTES.SOCIETIES, label: 'Societies (RWA)', icon: Building2 },
        { to: ROUTES.CORPORATE, label: 'Corporate B2B', icon: Briefcase },
        { to: ROUTES.SUPPORT, label: 'Support & Reviews', icon: LifeBuoy },
        { to: ROUTES.SETTINGS, label: 'Pricing & FAQs', icon: Settings },
        { to: ROUTES.AUDIT_LOGS, label: 'Audit Logs', icon: ScrollText },
      ],
    },
  ];

  const handleLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate(ROUTES.LOGIN) });
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">P</div>
          <div>
            <div className="brand-title">{APP_CONFIG.NAME}</div>
            <div className="brand-sub">{APP_CONFIG.CONSOLE_TITLE}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === ROUTES.DASHBOARD}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                    <Icon size={16} strokeWidth={1.9} />
                    <span>{item.label}</span>
                    {item.badge && item.badge > 0 ? (
                      <span className="nav-badge">{item.badge}</span>
                    ) : null}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: '#fff',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
              {user?.name || 'Admin'}
            </div>
            <div className="mono" style={{ fontSize: 10.5, color: '#8b9691' }}>
              {user?.role}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#c4ccc8' }}
            onClick={handleLogout}
            title="Sign out">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: connected ? '#15803d' : '#a16207',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ps-ink-secondary)' }}>
              {connected ? 'Live Operations Stream Connected' : 'Connecting Live Alerts...'}
            </span>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label="Toggle color theme">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="profile-chip"
              onClick={() => setProfileOpen(true)}
              aria-label="Open admin profile settings">
              <div className="profile-avatar">{(user?.name?.[0] ?? 'A').toUpperCase()}</div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{user?.name || 'Admin'}</div>
                <div className="mono" style={{ fontSize: 10, color: 'var(--ps-ink-muted)' }}>
                  {user?.role}
                </div>
              </div>
              <ChevronDown size={14} color="var(--ps-ink-muted)" />
            </button>
          </div>
        </header>

        <AdminProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          onLogout={handleLogout}
        />

        <main className="page-content">
          {alerts.length > 0 ? (
            <div
              style={{
                position: 'fixed',
                top: 68,
                right: 24,
                zIndex: 60,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                width: 340,
                maxWidth: 'calc(100vw - 32px)',
              }}>
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  style={{
                    background: '#111514',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '10px 12px',
                    borderLeft: `3px solid ${alert.type.includes('SOS') ? '#e11d48' : '#22c55e'}`,
                    boxShadow: '0 10px 28px rgba(17, 21, 20, 0.22)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{alert.title}</div>
                    {alert.body ? (
                      <div style={{ fontSize: 11.5, color: '#c4ccc8', marginTop: 2 }}>
                        {alert.body}
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissAlert(alert.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#8b9691',
                      cursor: 'pointer',
                      padding: 2,
                    }}
                    aria-label="Dismiss alert">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
