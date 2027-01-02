import { Gift } from 'lucide-react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminReferrals } from '@/hooks';
import { formatDateTime, formatINR } from '@/utils';

export function ReferralsPage() {
  const query = useAdminReferrals();
  const report = query.data?.data;
  const summary = report?.summary;
  const items = report?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Referrals & Rewards"
        description="Track invite conversions, pending referrals, and total referral rewards paid to wallets."
      />

      <div className="kpi-grid" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <div className="kpi-label"><span>Total Referrals</span></div>
          <div className="kpi-value">{summary?.total ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Rewarded</span></div>
          <div className="kpi-value" style={{ color: 'var(--ps-success)' }}>
            {summary?.rewarded ?? 0}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Pending</span></div>
          <div className="kpi-value">{summary?.pending ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Total Paid Out</span></div>
          <div className="kpi-value">{formatINR(summary?.totalRewardedAmount ?? 0)}</div>
        </div>
      </div>

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>
            Loading referrals...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Gift size={28} />}
            title="No referrals yet"
            description="When users share their code and friends onboard, conversions will appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Referrer</th>
                  <th>Invited User</th>
                  <th>Type</th>
                  <th>Reward</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td className="mono" style={{ fontWeight: 700 }}>{r.referralCode}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.referrer?.name ?? 'User'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {r.referrer?.phone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.referred?.name ?? 'User'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {r.referred?.phone}
                      </div>
                    </td>
                    <td><StatusBadge status={r.rewardType.replace('_', ' ')} variant="neutral" /></td>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--ps-success)' }}>
                      {formatINR(r.rewardAmount)}
                    </td>
                    <td>
                      <StatusBadge
                        status={r.status}
                        variant={r.status === 'REWARDED' ? 'success' : r.status === 'PENDING' ? 'warning' : 'danger'}
                      />
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      {formatDateTime(r.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
