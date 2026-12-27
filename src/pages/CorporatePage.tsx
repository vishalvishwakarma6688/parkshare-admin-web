import { Briefcase, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EmptyState, Modal, PageHeader } from '@/components/ui';
import { useCorporateAccounts, useCreateCorporateAccount } from '@/hooks';
import { formatINR, getErrorMessage } from '@/utils';

export function CorporatePage() {
  const query = useCorporateAccounts();
  const createAccount = useCreateCorporateAccount();

  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [monthlySeats, setMonthlySeats] = useState('10');
  const [monthlyRate, setMonthlyRate] = useState('25000');

  const items = query.data?.data ?? [];

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    createAccount.mutate(
      {
        companyName: companyName.trim(),
        gstNumber: gstNumber.trim() || undefined,
        billingEmail: billingEmail.trim(),
        monthlySeats: Number(monthlySeats || 10),
        monthlyRate: Number(monthlyRate || 0),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setCompanyName('');
          setGstNumber('');
          setBillingEmail('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Corporate B2B Accounts"
        description="Manage company parking seat packages, GST billing details, and monthly rates."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={14} /> New Account
          </button>
        }
      />

      {error ? (
        <div className="alert-error" style={{ marginBottom: 14 }}>
          {error}
        </div>
      ) : null}

      <div className="card">
        {query.isLoading ? (
          <div className="card-pad" style={{ fontSize: 13, color: 'var(--ps-ink-muted)' }}>
            Loading corporate accounts...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={28} />}
            title="No corporate accounts yet"
            description="Create a B2B account to allocate monthly parking seats to office teams."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Billing Email</th>
                  <th>GSTIN</th>
                  <th>Seats</th>
                  <th>Monthly Rate</th>
                </tr>
              </thead>
              <tbody>
                {items.map((acc) => (
                  <tr key={acc.id}>
                    <td style={{ fontWeight: 600 }}>{acc.companyName}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--ps-ink-secondary)' }}>{acc.billingEmail}</td>
                    <td className="mono" style={{ fontSize: 12, color: 'var(--ps-ink-muted)' }}>
                      {acc.gstNumber || '—'}
                    </td>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {acc._count?.members ?? 0} / {acc.monthlySeats}
                    </td>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--ps-success)' }}>
                      {formatINR(acc.monthlyRate)}/mo
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={open} title="Create Corporate B2B Account" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <span className="field-label">Company Name</span>
            <input
              className="input"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Billing Email</span>
            <input
              type="email"
              className="input"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">GST Number (optional)</span>
            <input
              className="input mono"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label className="field">
              <span className="field-label">Monthly Seats</span>
              <input
                type="number"
                className="input mono"
                min={1}
                value={monthlySeats}
                onChange={(e) => setMonthlySeats(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Monthly Rate (INR)</span>
              <input
                type="number"
                className="input mono"
                min={0}
                value={monthlyRate}
                onChange={(e) => setMonthlyRate(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={createAccount.isPending}>
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
