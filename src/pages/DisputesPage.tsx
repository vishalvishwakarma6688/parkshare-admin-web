import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminDisputes, useResolveDispute } from '@/hooks';
import type { AdminDispute } from '@/types';
import { formatDateTime, formatINR, getErrorMessage } from '@/utils';

export function DisputesPage() {
  const query = useAdminDisputes();
  const resolve = useResolveDispute();

  const [target, setTarget] = useState<AdminDispute | null>(null);
  const [resolution, setResolution] = useState('');
  const [outcome, setOutcome] = useState<'RELEASE' | 'REFUND' | 'NONE'>('RELEASE');
  const [error, setError] = useState<string | null>(null);

  const items = query.data?.data ?? [];

  const handleResolve = () => {
    if (!target || resolution.trim().length < 5) {
      setError('Resolution notes must be at least 5 characters.');
      return;
    }
    setError(null);
    resolve.mutate(
      {
        id: target.id,
        payload: {
          status: 'RESOLVED',
          resolution: resolution.trim(),
          releaseToHost: outcome === 'RELEASE',
          refundSeeker: outcome === 'REFUND',
        },
      },
      {
        onSuccess: () => {
          setTarget(null);
          setResolution('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Disputes & Escrow Holds"
        description="Review both sides and release escrow payout to host or issue full refund to seeker."
      />

      {error ? <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div> : null}

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading disputes...</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle size={28} />}
            title="No disputes raised"
            description="Everything is running smoothly with zero active escalations."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Reason</th>
                  <th>Raised By</th>
                  <th>Amount Held</th>
                  <th>Status</th>
                  <th>Opened</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{d.booking?.bookingCode ?? '—'}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{d.reason.replace(/_/g, ' ')}</div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)', maxWidth: 260 }}>{d.description}</div>
                    </td>
                    <td>{d.raiser?.name ?? 'User'}</td>
                    <td className="mono" style={{ fontWeight: 600 }}>{formatINR(d.booking?.totalAmount)}</td>
                    <td><StatusBadge status={d.status} /></td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatDateTime(d.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {d.status === 'OPEN' || d.status === 'UNDER_REVIEW' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setTarget(d);
                            setResolution('');
                          }}>
                          Resolve
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--ps-ink-muted)' }}>{d.resolution}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(target)} title={`Resolve Dispute (${target?.booking?.bookingCode ?? ''})`} onClose={() => setTarget(null)}>
        <label className="field">
          <span className="field-label">Escrow Settlement Decision</span>
          <select className="select" value={outcome} onChange={(e) => setOutcome(e.target.value as 'RELEASE' | 'REFUND' | 'NONE')}>
            <option value="RELEASE">Release held escrow to Host</option>
            <option value="REFUND">Refund full amount to Seeker</option>
            <option value="NONE">Close without changing payout</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Resolution Summary</span>
          <textarea className="textarea" value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Describe the decision sent to both parties..." />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={resolve.isPending} onClick={handleResolve}>
            Confirm Resolution
          </button>
        </div>
      </Modal>
    </div>
  );
}
