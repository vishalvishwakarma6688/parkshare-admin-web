import { Download, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminUsers, useUpdateUserStatus } from '@/hooks';
import { exportToCsv, formatShortDate, getErrorMessage } from '@/utils';

export function UsersPage() {
  const query = useAdminUsers(1);
  const updateStatus = useUpdateUserStatus();
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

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
      ['Name', 'Phone', 'Email', 'Role', 'TrustLevel', 'Status', 'Joined'],
      items.map((u) => [u.name ?? '', u.phone, u.email ?? '', u.role, u.trustLevel, u.status, u.createdAt])
    );
  };

  const handleStatusChange = (id: string, status: 'ACTIVE' | 'SUSPENDED' | 'BANNED') => {
    setError(null);
    updateStatus.mutate(
      { id, status, reason: `Moderated to ${status} via admin console` },
      { onError: (err) => setError(getErrorMessage(err)) }
    );
  };

  return (
    <div>
      <PageHeader
        title="Users & Trust Moderation"
        description="View registered hosts, seekers, trust tiers, and manage account status."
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
                    <td><StatusBadge status={u.status} /></td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatShortDate(u.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {u.role !== 'SUPER_ADMIN' && u.status !== 'DELETED' ? (
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          {u.status !== 'ACTIVE' ? (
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
                          )}
                        </div>
                      ) : (
                        <span style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>Protected</span>
                      )}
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
