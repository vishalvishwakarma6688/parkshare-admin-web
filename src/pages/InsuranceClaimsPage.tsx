import { ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useInsuranceClaims, useUpdateInsuranceClaim } from '@/hooks';
import type { InsuranceClaimItem } from '@/types';
import { formatDateTime, formatINR, getErrorMessage } from '@/utils';

const CLAIM_FILTERS = ['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PAID'] as const;

const claimVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
  switch (status) {
    case 'APPROVED':
    case 'PAID':
      return 'success';
    case 'UNDER_REVIEW':
      return 'info';
    case 'REJECTED':
      return 'danger';
    default:
      return 'warning';
  }
};

export function InsuranceClaimsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const query = useInsuranceClaims(statusFilter === 'ALL' ? undefined : statusFilter);
  const updateClaim = useUpdateInsuranceClaim();

  const [selected, setSelected] = useState<InsuranceClaimItem | null>(null);
  const [nextStatus, setNextStatus] = useState<'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID'>('UNDER_REVIEW');
  const [adminNote, setAdminNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const items = query.data?.data ?? [];

  const openModal = (claim: InsuranceClaimItem) => {
    setSelected(claim);
    setNextStatus(claim.status === 'SUBMITTED' ? 'UNDER_REVIEW' : 'APPROVED');
    setAdminNote(claim.adminNote ?? '');
    setError(null);
  };

  const handleSave = () => {
    if (!selected) return;
    setError(null);
    updateClaim.mutate(
      { id: selected.id, status: nextStatus, adminNote: adminNote.trim() || undefined },
      {
        onSuccess: () => setSelected(null),
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Insurance Claims"
        description="Inspect vehicle damage, scratch, dent, or theft claims attached to ParkShare bookings."
      />

      {error ? (
        <div className="alert-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {CLAIM_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(s)}>
            {s === 'ALL' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>
            Loading insurance claims...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShieldAlert size={28} />}
            title="No insurance claims"
            description="Submitted damage or theft claims will appear here for review."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Claim</th>
                  <th>Booking / Claimant</th>
                  <th>Incident</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Filed</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((claim) => (
                  <tr key={claim.id}>
                    <td>
                      <div className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                        {claim.claimCode}
                      </div>
                      {claim.policyRef ? (
                        <div className="mono" style={{ fontSize: 11, color: 'var(--ps-ink-muted)' }}>
                          {claim.policyRef}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <div className="mono" style={{ fontSize: 12, fontWeight: 500 }}>
                        {claim.booking?.bookingCode ?? '—'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)' }}>
                        {claim.claimant?.name ?? 'User'} {claim.claimant?.phone ? `• ${claim.claimant.phone}` : ''}
                      </div>
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                        {claim.incidentType.replace('_', ' ')}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-secondary)', marginTop: 2 }}>
                        {claim.description}
                      </div>
                    </td>
                    <td className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                      {formatINR(claim.claimAmount)}
                    </td>
                    <td>
                      <StatusBadge
                        status={claim.status.replace('_', ' ')}
                        variant={claimVariant(claim.status)}
                      />
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      {formatDateTime(claim.createdAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openModal(claim)}>
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        title={`Review Claim ${selected?.claimCode ?? ''}`}
        onClose={() => setSelected(null)}>
        <div style={{ fontSize: 13, color: 'var(--ps-ink-secondary)', lineHeight: 1.5 }}>
          <strong>{selected?.incidentType.replace('_', ' ')}</strong> — {selected?.description}
        </div>
        {selected && selected.evidence.length > 0 ? (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {selected.evidence.map((url, idx) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="badge badge-info">
                Evidence {idx + 1}
              </a>
            ))}
          </div>
        ) : null}
        <label className="field">
          <span className="field-label">Decision Status</span>
          <select
            className="select"
            value={nextStatus}
            onChange={(e) =>
              setNextStatus(e.target.value as 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID')
            }>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="PAID">Paid</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Admin Note (sent to claimant)</span>
          <textarea
            className="textarea"
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Assessment details, approved amount, or rejection reason..."
          />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={updateClaim.isPending}
            onClick={handleSave}>
            Save Decision
          </button>
        </div>
      </Modal>
    </div>
  );
}
