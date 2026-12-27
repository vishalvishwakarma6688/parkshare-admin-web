import { Check, MapPin, Pause, Play, Search, X } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import {
  useAllListings,
  useApproveListing,
  usePendingListings,
  useRejectListing,
  useUpdateListingStatus,
} from '@/hooks';
import type { PendingSpot } from '@/types';
import { formatDateTime, formatINR, getErrorMessage } from '@/utils';

type TabMode = 'pending' | 'all';
const STATUS_FILTERS = ['ALL', 'ACTIVE', 'PAUSED', 'PENDING_APPROVAL', 'REJECTED', 'DRAFT'] as const;

const statusVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'PENDING_APPROVAL':
      return 'warning';
    case 'REJECTED':
      return 'danger';
    case 'PAUSED':
      return 'info';
    default:
      return 'neutral';
  }
};

export function ListingsPage() {
  const [tab, setTab] = useState<TabMode>('pending');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const pendingQuery = usePendingListings();
  const allQuery = useAllListings(
    statusFilter === 'ALL' ? undefined : statusFilter,
    search.trim() || undefined
  );
  const approve = useApproveListing();
  const reject = useRejectListing();
  const updateStatus = useUpdateListingStatus();

  const [rejectTarget, setRejectTarget] = useState<PendingSpot | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeQuery = tab === 'pending' ? pendingQuery : allQuery;
  const items = activeQuery.data?.data ?? [];

  const handleApprove = (id: string) => {
    setError(null);
    approve.mutate(id, { onError: (err) => setError(getErrorMessage(err)) });
  };

  const handleToggleStatus = (spot: PendingSpot, next: 'ACTIVE' | 'PAUSED') => {
    setError(null);
    updateStatus.mutate(
      { id: spot.id, status: next },
      { onError: (err) => setError(getErrorMessage(err)) }
    );
  };

  const handleConfirmReject = () => {
    if (!rejectTarget || reason.trim().length < 5) {
      setError('Rejection reason must be at least 5 characters.');
      return;
    }
    setError(null);
    reject.mutate(
      { id: rejectTarget.id, reason: reason.trim() },
      {
        onSuccess: () => {
          setRejectTarget(null);
          setReason('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Listings & Approval Queue"
        description="Review pending spots and manage all live, paused, or rejected parking spaces."
        actions={
          <div style={{ display: 'inline-flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${tab === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab('pending')}>
              Pending Queue ({pendingQuery.data?.data?.length ?? 0})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab('all')}>
              All Spots
            </button>
          </div>
        }
      />

      {error ? (
        <div className="alert-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      ) : null}

      {tab === 'all' ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setStatusFilter(s)}>
                {s === 'ALL' ? 'All' : s.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 240 }}>
            <Search
              size={14}
              color="var(--ps-ink-muted)"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="input"
              style={{ paddingLeft: 32, height: 34, fontSize: 12.5 }}
              placeholder="Search title, city, society..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      <div className="card">
        {activeQuery.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>
            Loading listings...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<MapPin size={28} />}
            title={tab === 'pending' ? 'Queue is clear' : 'No matching spots'}
            description={
              tab === 'pending'
                ? 'All submitted parking spots have been reviewed.'
                : 'Try adjusting the status filter or search query.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Spot</th>
                  <th>Host</th>
                  <th>Pricing</th>
                  <th>Status / Proof</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((spot) => (
                  <tr key={spot.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{spot.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)', marginTop: 2 }}>
                        {spot.societyName ? `${spot.societyName}, ` : ''}
                        {spot.city} • {spot.type} • {spot.vehicleSize.replace('_', ' ')}
                        {spot.instantBook ? ' • Instant' : ' • Manual Approval'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{spot.host?.name ?? 'Host'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {spot.host?.phone}
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      <div>{formatINR(spot.pricing?.hourly)}/hr</div>
                      <div style={{ color: 'var(--ps-ink-muted)', fontSize: 11.5 }}>
                        {formatINR(spot.pricing?.daily)}/d • {formatINR(spot.pricing?.monthly)}/mo
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <StatusBadge
                          status={spot.status.replace('_', ' ')}
                          variant={statusVariant(spot.status)}
                        />
                        <StatusBadge
                          status={`${spot.photos.length} photos`}
                          variant={spot.photos.length >= 3 ? 'success' : 'warning'}
                        />
                        {spot.ownershipProofUrl ? (
                          <a
                            href={spot.ownershipProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="badge badge-info">
                            Proof
                          </a>
                        ) : null}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      {formatDateTime(spot.createdAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {spot.status === 'PENDING_APPROVAL' ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={approve.isPending}
                              onClick={() => handleApprove(spot.id)}>
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                setRejectTarget(spot);
                                setReason('');
                              }}>
                              <X size={14} /> Reject
                            </button>
                          </>
                        ) : spot.status === 'ACTIVE' ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={updateStatus.isPending}
                            onClick={() => handleToggleStatus(spot, 'PAUSED')}>
                            <Pause size={13} /> Pause
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={updateStatus.isPending}
                            onClick={() => handleToggleStatus(spot, 'ACTIVE')}>
                            <Play size={13} /> Activate
                          </button>
                        )}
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
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.title ?? ''}"`}
        onClose={() => setRejectTarget(null)}>
        <label className="field">
          <span className="field-label">Reason sent to host</span>
          <textarea
            className="textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Blurry allotment proof, please re-upload clear copy."
          />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={reject.isPending}
            onClick={handleConfirmReject}>
            Confirm Rejection
          </button>
        </div>
      </Modal>
    </div>
  );
}
