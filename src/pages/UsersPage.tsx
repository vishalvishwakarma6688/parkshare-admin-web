import { Download, Search, Sparkles, Users } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useAdjustUserPoints, useAdminUsers, useUpdateUserStatus } from '@/hooks';
import type { AdminUser } from '@/types';
import { exportToCsv, formatShortDate, getErrorMessage } from '@/utils';

export function UsersPage() {
  const query = useAdminUsers(1);
  const updateStatus = useUpdateUserStatus();
  const adjustPoints = useAdjustUserPoints();
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [pointsTarget, setPointsTarget] = useState<AdminUser | null>(null);
  const [pointsDelta, setPointsDelta] = useState('100');
  const [pointsNote, setPointsNote] = useState('Welcome bonus ParkCoins');

  const rawItems = query.data?.data ?? [];
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawItems;
    return rawItems.filter((u) =>
      [u.name, u.phone, u.email, u.role]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rawItems, search]);

  const handleExport = () => {
    exportToCsv(
      'parkshare-users.csv',
      ['Name', 'Phone', 'Email', 'Role', 'TrustLevel', 'ParkCoins', 'Status', 'Joined'],
      items.map((u) => [
        u.name ?? '',
        u.phone,
        u.email ?? '',
        u.role,
        u.trustLevel,
        u.pointsBalance ?? 0,
        u.status,
        u.createdAt,
      ])
    );
  };

  const handleStatusChange = (id: string, status: 'ACTIVE' | 'SUSPENDED' | 'BANNED') => {
    setError(null);
    updateStatus.mutate(
      { id, status, reason: `Moderated to ${status} via admin console` },
      { onError: (err) => setError(getErrorMessage(err)) }
    );
  };

  const handleSavePoints = (e: FormEvent) => {
    e.preventDefault();
    if (!pointsTarget) return;
    const delta = Math.round(Number(pointsDelta));
    if (!Number.isFinite(delta) || delta === 0) {
      setError('Enter a non-zero integer points value (positive to credit, negative to deduct).');
      return;
    }
    setError(null);
    adjustPoints.mutate(
      { userId: pointsTarget.id, points: delta, description: pointsNote.trim() || 'Admin bonus' },
      {
        onSuccess: () => {
          setPointsTarget(null);
          setPointsDelta('100');
          setPointsNote('Welcome bonus ParkCoins');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Users & Trust Moderation"
        description="View registered hosts, seekers, trust tiers, ParkCoins balances, and manage account status."
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ position: 'relative', minWidth: 210 }}>
              <Search size={14} color="var(--ps-ink-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                className="input"
                style={{ paddingLeft: 32, height: 34, fontSize: 12.5 }}
                placeholder="Search name, phone, role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport} disabled={items.length === 0}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      />

      {error ? <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div> : null}

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading users...</div>
        ) : items.length === 0 ? (
          <EmptyState icon={<Users size={28} />} title="No users found" description="Registered users will appear here." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone / Email</th>
                  <th>Role</th>
                  <th>Trust Level</th>
                  <th>ParkCoins</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th style={{ textAlign: 'right' }}>Moderation</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name ?? 'Unnamed User'}</td>
                    <td>
                      <div className="mono" style={{ fontSize: 12 }}>{u.phone}</div>
                      {u.email ? <div style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>{u.email}</div> : null}
                    </td>
                    <td><StatusBadge status={u.role} variant="neutral" /></td>
                    <td><StatusBadge status={u.trustLevel} /></td>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--ps-success)' }}>
                      {u.pointsBalance ?? 0}
                    </td>
                    <td><StatusBadge status={u.status} /></td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatShortDate(u.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setPointsTarget(u);
                            setError(null);
                          }}>
                          <Sparkles size={13} /> Points
                        </button>
                        {u.role !== 'SUPER_ADMIN' && u.status !== 'DELETED' ? (
                          u.status !== 'ACTIVE' ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStatusChange(u.id, 'ACTIVE')}>
                              Activate
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleStatusChange(u.id, 'SUSPENDED')}>
                                Suspend
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleStatusChange(u.id, 'BANNED')}>
                                Ban
                              </button>
                            </>
                          )
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(pointsTarget)}
        title={`Adjust ParkCoins for ${pointsTarget?.name || pointsTarget?.phone || ''}`}
        onClose={() => setPointsTarget(null)}>
        <form onSubmit={handleSavePoints} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 12.5, color: 'var(--ps-ink-muted)' }}>
            Current balance: <strong className="mono">{pointsTarget?.pointsBalance ?? 0}</strong> ParkCoins
          </div>
          <label className="field">
            <span className="field-label">Points Delta (+ to credit, − to deduct)</span>
            <input
              type="number"
              className="input mono"
              value={pointsDelta}
              onChange={(e) => setPointsDelta(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Reason / Description</span>
            <input
              className="input"
              value={pointsNote}
              onChange={(e) => setPointsNote(e.target.value)}
              required
            />
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setPointsTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={adjustPoints.isPending}>
              {adjustPoints.isPending ? 'Saving...' : 'Update Points'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
