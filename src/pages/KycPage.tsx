import { Check, FileCheck2, X } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useApproveKyc, usePendingKyc, useRejectKyc } from '@/hooks';
import type { PendingKyc } from '@/types';
import { formatDateTime, getErrorMessage } from '@/utils';

export function KycPage() {
  const query = usePendingKyc();
  const approve = useApproveKyc();
  const reject = useRejectKyc();

  const [rejectTarget, setRejectTarget] = useState<PendingKyc | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const items = query.data?.data ?? [];

  const handleConfirmReject = () => {
    if (!rejectTarget || note.trim().length < 5) {
      setError('Rejection note must be at least 5 characters.');
      return;
    }
    setError(null);
    reject.mutate(
      { id: rejectTarget.id, note: note.trim() },
      {
        onSuccess: () => {
          setRejectTarget(null);
          setNote('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="KYC Verification Queue"
        description="Aadhaar values are masked and tokenized per UIDAI & DPDP Act 2023 norms."
      />

      {error ? <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div> : null}

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading KYC submissions...</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 size={28} />}
            title="No pending KYC records"
            description="All user identity & driving licence submissions are up to date."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Document Type</th>
                  <th>Masked Reference</th>
                  <th>File</th>
                  <th>Submitted</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((rec) => (
                  <tr key={rec.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{rec.user?.name ?? 'User'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {rec.user?.phone}
                      </div>
                    </td>
                    <td><StatusBadge status={rec.type} variant="info" /></td>
                    <td className="mono">{rec.maskedNumber ?? '—'}</td>
                    <td>
                      {rec.documentUrl ? (
                        <a href={rec.documentUrl} target="_blank" rel="noreferrer" className="badge badge-neutral">
                          Open Document
                        </a>
                      ) : (
                        <span style={{ color: 'var(--ps-ink-muted)', fontSize: 12 }}>No file</span>
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatDateTime(rec.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={approve.isPending}
                          onClick={() => approve.mutate(rec.id)}>
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            setRejectTarget(rec);
                            setNote('');
                          }}>
                          <X size={14} /> Reject
                        </button>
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
        title={`Reject ${rejectTarget?.type.replace(/_/g, ' ') ?? 'KYC'}`}
        onClose={() => setRejectTarget(null)}>
        <label className="field">
          <span className="field-label">Rejection Note</span>
          <textarea
            className="textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Explain why the document needs re-submission..."
          />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" disabled={reject.isPending} onClick={handleConfirmReject}>
            Confirm Rejection
          </button>
        </div>
      </Modal>
    </div>
  );
}
