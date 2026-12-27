import { Download, Wallet } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminPayouts, useProcessPayout } from '@/hooks';
import type { AdminPayout } from '@/types';
import { exportToCsv, formatDateTime, formatINR, getErrorMessage } from '@/utils';

const PAYOUT_FILTERS = ['', 'REQUESTED', 'PROCESSING', 'PAID', 'FAILED'];

export function PayoutsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const query = useAdminPayouts(statusFilter || undefined);
  const process = useProcessPayout();

  const [target, setTarget] = useState<AdminPayout | null>(null);
  const [nextStatus, setNextStatus] = useState<'PROCESSING' | 'PAID' | 'FAILED'>('PAID');
  const [bankRef, setBankRef] = useState('');
  const [failureNote, setFailureNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const items = query.data?.data ?? [];

  const handleExport = () => {
    exportToCsv(
      'parkshare-payouts.csv',
      ['Host', 'Phone', 'Mode', 'Destination', 'Gross', 'Fee', 'Net', 'Status', 'BankRef', 'RequestedAt'],
      items.map((p) => [
        p.host?.name ?? '',
        p.host?.phone ?? '',
        p.mode,
        p.destination ?? '',
        p.amount,
        p.fee,
        p.netAmount || p.amount,
        p.status,
        p.bankRef ?? '',
        p.requestedAt,
      ])
    );
  };

  const handleSubmit = () => {
    if (!target) return;
    setError(null);
    process.mutate(
      {
        id: target.id,
        payload: {
          status: nextStatus,
          ...(bankRef.trim() ? { bankRef: bankRef.trim() } : {}),
          ...(failureNote.trim() ? { failureNote: failureNote.trim() } : {}),
        },
      },
      {
        onSuccess: () => {
          setTarget(null);
          setBankRef('');
          setFailureNote('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Host Payouts"
        description="Process T+1 and instant bank/UPI withdrawals. Failed payouts automatically refund the host wallet."
        actions={
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport} disabled={items.length === 0}>
            <Download size={14} /> Export CSV
          </button>
        }
      />

      <div style={{ marginBottom: 14 }}>
        <div className="tabs">
          {PAYOUT_FILTERS.map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              className={`tab-btn${statusFilter === f ? ' active' : ''}`}
              onClick={() => setStatusFilter(f)}>
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      {error ? <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div> : null}

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>Loading payouts...</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Wallet size={28} />}
            title="No payout requests"
            description="Host withdrawal requests will appear here for processing."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Host</th>
                  <th>Mode / Dest</th>
                  <th style={{ textAlign: 'right' }}>Gross</th>
                  <th style={{ textAlign: 'right' }}>Fee</th>
                  <th style={{ textAlign: 'right' }}>Net Payout</th>
                  <th>Status</th>
                  <th>Requested</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.host?.name ?? 'Host'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {p.host?.phone}
                      </div>
                    </td>
                    <td>
                      <div><StatusBadge status={p.mode} variant={p.mode === 'INSTANT' ? 'info' : 'neutral'} /></div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)', marginTop: 2 }}>
                        {p.destination ?? '—'}
                      </div>
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>{formatINR(p.amount)}</td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--ps-ink-muted)' }}>{formatINR(p.fee)}</td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--ps-success)' }}>
                      {formatINR(p.netAmount || p.amount)}
                    </td>
                    <td><StatusBadge status={p.status} /></td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatDateTime(p.requestedAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {p.status !== 'PAID' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setTarget(p);
                            setNextStatus('PAID');
                          }}>
                          Process
                        </button>
                      ) : (
                        <span className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                          {p.bankRef ?? 'Settled'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(target)} title={`Process Payout (${formatINR(target?.netAmount || target?.amount)})`} onClose={() => setTarget(null)}>
        <label className="field">
          <span className="field-label">New Status</span>
          <select className="select" value={nextStatus} onChange={(e) => setNextStatus(e.target.value as 'PROCESSING' | 'PAID' | 'FAILED')}>
            <option value="PROCESSING">PROCESSING</option>
            <option value="PAID">PAID</option>
            <option value="FAILED">FAILED (Auto-refunds wallet)</option>
          </select>
        </label>
        {nextStatus === 'PAID' ? (
          <label className="field">
            <span className="field-label">UTR / Bank Reference</span>
            <input className="input mono" value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="UTR1234567890" />
          </label>
        ) : null}
        {nextStatus === 'FAILED' ? (
          <label className="field">
            <span className="field-label">Failure Note</span>
            <textarea className="textarea" value={failureNote} onChange={(e) => setFailureNote(e.target.value)} placeholder="Reason for transfer failure..." />
          </label>
        ) : null}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={process.isPending} onClick={handleSubmit}>
            Save Update
          </button>
        </div>
      </Modal>
    </div>
  );
}
