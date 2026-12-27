import { CalendarCheck, Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminBookings } from '@/hooks';
import { exportToCsv, formatDateTime, formatINR } from '@/utils';

const FILTERS = ['', 'PENDING_HOST_APPROVAL', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'COMPLETED', 'DISPUTED'];

export function BookingsPage() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const query = useAdminBookings(status || undefined);
  const rawItems = query.data?.data ?? [];

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawItems;
    return rawItems.filter((b) =>
      [b.bookingCode, b.spot?.title, b.spot?.city, b.seeker?.name, b.vehicle?.plateNo]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rawItems, search]);

  const handleExport = () => {
    exportToCsv(
      'parkshare-bookings.csv',
      ['Code', 'Spot', 'City', 'Seeker', 'Plate', 'Start', 'End', 'Status', 'Total', 'Commission'],
      items.map((b) => [
        b.bookingCode,
        b.spot?.title ?? '',
        b.spot?.city ?? '',
        b.seeker?.name ?? '',
        b.vehicle?.plateNo ?? '',
        b.startTime,
        b.endTime,
        b.status,
        b.totalAmount,
        b.commission,
      ])
    );
  };

  return (
    <div>
      <PageHeader
        title="Bookings Monitor"
        description="Track every parking session, commission split, and status across the marketplace."
        actions={
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport} disabled={items.length === 0}>
            <Download size={14} /> Export CSV
          </button>
        }
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
        <div className="tabs">
          {FILTERS.map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              className={`tab-btn${status === f ? ' active' : ''}`}
              onClick={() => setStatus(f)}>
              {f ? f.replace(/_/g, ' ') : 'All'}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 230 }}>
          <Search size={14} color="var(--ps-ink-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32, height: 34, fontSize: 12.5 }}
            placeholder="Search code, spot, plate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading bookings...</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck size={28} />}
            title="No bookings match"
            description="Try switching the status filter or check back once seekers start booking."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Spot</th>
                  <th>Seeker / Vehicle</th>
                  <th>Window</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th style={{ textAlign: 'right' }}>Commission</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => (
                  <tr key={b.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{b.bookingCode}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{b.spot?.title ?? '—'}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>{b.spot?.city}</div>
                    </td>
                    <td>
                      <div>{b.seeker?.name ?? '—'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {b.vehicle?.plateNo ?? '—'}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      <div>{formatDateTime(b.startTime)}</div>
                      <div style={{ color: 'var(--ps-ink-muted)' }}>{formatDateTime(b.endTime)}</div>
                    </td>
                    <td><StatusBadge status={b.status} /></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--ps-success)', fontWeight: 600 }}>
                      {formatINR(b.commission)}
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
