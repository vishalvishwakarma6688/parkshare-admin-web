import { Pause, Play, Plus, Tag, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import {
  useAdminCoupons,
  useCreateCoupon,
  useDeleteCoupon,
  useUpdateCoupon,
} from '@/hooks';
import type { CouponItem } from '@/types';
import { formatINR, formatShortDate, getErrorMessage } from '@/utils';

export function CouponsPage() {
  const query = useAdminCoupons();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'FLAT' | 'PERCENT'>('PERCENT');
  const [discountValue, setDiscountValue] = useState('20');
  const [maxDiscount, setMaxDiscount] = useState('100');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [applicableTo, setApplicableTo] = useState<'ALL' | 'HOURLY' | 'DAILY' | 'MONTHLY'>('ALL');
  const [firstBookingOnly, setFirstBookingOnly] = useState(false);
  const [usageLimit, setUsageLimit] = useState('');
  const [perUserLimit, setPerUserLimit] = useState('1');
  const [validTo, setValidTo] = useState('');

  const items = query.data?.data ?? [];

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    createCoupon.mutate(
      {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim() || undefined,
        discountType,
        discountValue: Number(discountValue),
        maxDiscount: discountType === 'PERCENT' && maxDiscount ? Number(maxDiscount) : null,
        minOrderAmount: Number(minOrderAmount || 0),
        applicableTo,
        firstBookingOnly,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        perUserLimit: Number(perUserLimit || 1),
        validTo: validTo ? new Date(validTo).toISOString() : null,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setCode('');
          setTitle('');
          setDescription('');
          setUsageLimit('');
          setValidTo('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  const handleToggle = (coupon: CouponItem) => {
    setError(null);
    updateCoupon.mutate(
      { id: coupon.id, payload: { isActive: !coupon.isActive } },
      { onError: (err) => setError(getErrorMessage(err)) }
    );
  };

  const handleDelete = (coupon: CouponItem) => {
    if (!window.confirm(`Delete promo code "${coupon.code}"?`)) return;
    setError(null);
    deleteCoupon.mutate(coupon.id, { onError: (err) => setError(getErrorMessage(err)) });
  };

  return (
    <div>
      <PageHeader
        title="Promo Coupons"
        description="Create flat or percentage discount codes. Discounts reduce driver payable total without affecting host payouts."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={14} /> New Coupon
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
            Loading promo codes...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Tag size={28} />}
            title="No promo coupons yet"
            description="Create a welcome or seasonal code like WELCOME50 or FIRST20 to boost bookings."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Code / Offer</th>
                  <th>Discount</th>
                  <th>Rules</th>
                  <th>Usage</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>
                        {c.code}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)', marginTop: 2 }}>
                        {c.title}
                      </div>
                    </td>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--ps-success)' }}>
                      {c.discountType === 'PERCENT'
                        ? `${c.discountValue}%${c.maxDiscount ? ` (max ${formatINR(c.maxDiscount)})` : ''}`
                        : formatINR(c.discountValue)}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      <div>Plan: {c.applicableTo}</div>
                      <div>
                        Min: {formatINR(c.minOrderAmount)}
                        {c.firstBookingOnly ? ' • First booking' : ''}
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      {c.usedCount} / {c.usageLimit ?? '∞'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>
                      {c.validTo ? formatShortDate(c.validTo) : 'No expiry'}
                    </td>
                    <td>
                      <StatusBadge
                        status={c.isActive ? 'ACTIVE' : 'PAUSED'}
                        variant={c.isActive ? 'success' : 'warning'}
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggle(c)}>
                          {c.isActive ? <Pause size={13} /> : <Play size={13} />}
                          {c.isActive ? 'Pause' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(c)}>
                          <Trash2 size={13} />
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

      <Modal open={open} title="Create Promo Coupon" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label className="field">
              <span className="field-label">Coupon Code</span>
              <input
                className="input mono"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="WELCOME50"
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Applies To</span>
              <select
                className="select"
                value={applicableTo}
                onChange={(e) =>
                  setApplicableTo(e.target.value as 'ALL' | 'HOURLY' | 'DAILY' | 'MONTHLY')
                }>
                <option value="ALL">All Plans</option>
                <option value="HOURLY">Hourly</option>
                <option value="DAILY">Daily</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Offer Title</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="20% off your first booking"
              required
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label className="field">
              <span className="field-label">Discount Type</span>
              <select
                className="select"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'FLAT' | 'PERCENT')}>
                <option value="PERCENT">Percentage (%)</option>
                <option value="FLAT">Flat Amount (₹)</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">
                {discountType === 'PERCENT' ? 'Percent (%)' : 'Amount (₹)'}
              </span>
              <input
                type="number"
                className="input mono"
                min={1}
                max={discountType === 'PERCENT' ? 100 : 10000}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {discountType === 'PERCENT' ? (
              <label className="field">
                <span className="field-label">Max Discount Cap (₹)</span>
                <input
                  type="number"
                  className="input mono"
                  min={1}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value)}
                />
              </label>
            ) : null}
            <label className="field">
              <span className="field-label">Min Order Amount (₹)</span>
              <input
                type="number"
                className="input mono"
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label className="field">
              <span className="field-label">Global Usage Limit (blank = unlimited)</span>
              <input
                type="number"
                className="input mono"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Per-User Limit</span>
              <input
                type="number"
                className="input mono"
                min={1}
                value={perUserLimit}
                onChange={(e) => setPerUserLimit(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Expiry Date (optional)</span>
            <input
              type="date"
              className="input"
              value={validTo}
              onChange={(e) => setValidTo(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={firstBookingOnly}
              onChange={(e) => setFirstBookingOnly(e.target.checked)}
            />
            <span>First booking only</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={createCoupon.isPending}>
              {createCoupon.isPending ? 'Creating...' : 'Create Coupon'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
