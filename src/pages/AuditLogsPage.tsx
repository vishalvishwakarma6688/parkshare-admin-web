import { Download, ScrollText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { useAuditLogs } from '@/hooks';
import { exportToCsv, formatDateTime } from '@/utils';

export function AuditLogsPage() {
  const query = useAuditLogs(1);
  const [search, setSearch] = useState('');
  const rawItems = query.data?.data ?? [];

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawItems;
    return rawItems.filter((l) =>
      [l.action, l.entity, l.entityId, l.actor?.name, l.actor?.role, l.metadata]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rawItems, search]);

  const handleExport = () => {
    exportToCsv(
      'parkshare-audit-logs.csv',
      ['Timestamp', 'Action', 'Actor', 'Role', 'Entity', 'EntityId', 'Metadata'],
      items.map((l) => [
        l.createdAt,
        l.action,
        l.actor?.name ?? 'System',
        l.actor?.role ?? 'AUTO',
        l.entity,
        l.entityId ?? '',
        l.metadata ?? '',
      ])
    );
  };

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        description="Immutable ledger of administrative actions, listing approvals, payouts, and security events."
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ position: 'relative', minWidth: 220 }}>
              <Search size={14} color="var(--ps-ink-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                className="input"
                style={{ paddingLeft: 32, height: 34, fontSize: 12.5 }}
                placeholder="Filter action, actor, entity..."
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

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading audit trail...</div>
        ) : items.length === 0 ? (
          <EmptyState icon={<ScrollText size={28} />} title="No audit events yet" description="Actions taken across ParkShare are recorded here." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Entity</th>
                  <th>Metadata</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log.id}>
                    <td className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-secondary)', whiteSpace: 'nowrap' }}>
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td><StatusBadge status={log.action} variant="neutral" /></td>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: 12.5 }}>{log.actor?.name ?? 'System'}</div>
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--ps-ink-muted)' }}>{log.actor?.role ?? 'AUTO'}</div>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5 }}>
                      {log.entity}
                      {log.entityId ? <span style={{ color: 'var(--ps-ink-muted)' }}> · {log.entityId.slice(0, 8)}</span> : null}
                    </td>
                    <td className="mono" style={{ fontSize: 11, color: 'var(--ps-ink-secondary)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.metadata ?? '—'}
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
