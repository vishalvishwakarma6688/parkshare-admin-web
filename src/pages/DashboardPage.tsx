import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  FileCheck2,
  IndianRupee,
  MapPin,
  Users,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useAdminDashboard, useAdminMetrics } from '@/hooks';
import { formatINR } from '@/utils';

const formatUptime = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m ${seconds % 60}s`;
};

export function DashboardPage() {
  const { data, isLoading } = useAdminDashboard();
  const metricsQuery = useAdminMetrics();
  const m = data?.data;
  const rt = metricsQuery.data?.data;

  const queues = [
    {
      label: 'Pending Listings',
      count: m?.spots.pendingApproval ?? 0,
      desc: 'Review photos, ownership declaration & location pins',
      to: ROUTES.LISTINGS,
      icon: MapPin,
    },
    {
      label: 'KYC Verification Queue',
      count: m?.kyc.pending ?? 0,
      desc: 'Masked Aadhaar, PAN, Driving Licence & proofs',
      to: ROUTES.KYC,
      icon: FileCheck2,
    },
    {
      label: 'Payout Requests',
      count: m?.payouts.pending ?? 0,
      desc: 'Mark transfers processing, paid, or failed',
      to: ROUTES.PAYOUTS,
      icon: Wallet,
    },
    {
      label: 'Open Disputes',
      count: m?.disputes.open ?? 0,
      desc: 'Escrow on hold — resolve within 24 hr SLA',
      to: ROUTES.DISPUTES,
      icon: AlertTriangle,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Operations Overview"
        description="Live marketplace metrics, pending moderation queues, and revenue ledger."
      />

      {isLoading ? (
        <div className="card card-pad" style={{ color: 'var(--ps-ink-muted)', fontSize: 13 }}>
          Loading dashboard metrics...
        </div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Gross Merchandise Value</span>
                <IndianRupee size={15} />
              </div>
              <div className="kpi-value">{formatINR(m?.revenue.gmv)}</div>
              <div className="kpi-sub">
                Commission: <strong className="mono">{formatINR(m?.revenue.commissionEarned)}</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Active Parking Spots</span>
                <MapPin size={15} />
              </div>
              <div className="kpi-value">{m?.spots.active ?? 0}</div>
              <div className="kpi-sub">{m?.spots.pendingApproval ?? 0} awaiting approval</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Total Bookings</span>
                <CalendarCheck size={15} />
              </div>
              <div className="kpi-value">{m?.bookings.total ?? 0}</div>
              <div className="kpi-sub">
                Service fees: <strong className="mono">{formatINR(m?.revenue.serviceFeesEarned)}</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">
                <span>Registered Users</span>
                <Users size={15} />
              </div>
              <div className="kpi-value">{m?.users.total ?? 0}</div>
              <div className="kpi-sub">{m?.kyc.pending ?? 0} KYC submissions pending</div>
            </div>
          </div>

          <h2 style={{ fontSize: 14, fontWeight: 700, margin: '26px 0 12px', color: 'var(--ps-ink-secondary)' }}>
            Action Queues
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 14,
            }}>
            {queues.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.to}
                  to={q.to}
                  className="card card-pad"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 9,
                        background: q.count > 0 ? 'var(--ps-warning-bg)' : 'var(--ps-surface-muted)',
                        color: q.count > 0 ? 'var(--ps-warning)' : 'var(--ps-ink-secondary)',
                        display: 'grid',
                        placeItems: 'center',
                      }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{q.label}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--ps-ink-muted)', marginTop: 2 }}>{q.desc}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono" style={{ fontSize: 20, fontWeight: 700 }}>
                      {q.count}
                    </span>
                    <ArrowRight size={16} color="var(--ps-ink-muted)" />
                  </div>
                </Link>
              );
            })}
          </div>

          {rt ? (
            <>
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  margin: '26px 0 12px',
                  color: 'var(--ps-ink-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}>
                <Activity size={15} /> System Runtime Health
              </h2>
              <div className="card card-pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ps-ink-muted)', fontWeight: 600 }}>API UPTIME</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                    {formatUptime(rt.uptimeSeconds)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ps-ink-muted)', fontWeight: 600 }}>MEMORY (RSS / HEAP)</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                    {rt.memoryMb.rss} / {rt.memoryMb.heapUsed} MB
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ps-ink-muted)', fontWeight: 600 }}>LIVE SOCKETS</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 2, color: 'var(--ps-success)' }}>
                    {rt.websocketClients} connected
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ps-ink-muted)', fontWeight: 600 }}>SOCIETIES</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                    {rt.database.societies}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ps-ink-muted)', fontWeight: 600 }}>MONTHLY PASSES</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                    {rt.database.passes}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
