import { Building2, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useCreateSociety, useSocieties, useUpdateSociety } from '@/hooks';
import type { SocietyItem } from '@/types';
import { getErrorMessage } from '@/utils';

export function SocietiesPage() {
  const query = useSocieties();
  const createSociety = useCreateSociety();
  const updateSociety = useUpdateSociety();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SocietyItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [city, setCity] = useState('Mohali');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [maxVehicles, setMaxVehicles] = useState('50');

  const [editQuota, setEditQuota] = useState('50');
  const [editApproved, setEditApproved] = useState(true);

  const items = query.data?.data ?? [];

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    createSociety.mutate(
      {
        name: name.trim(),
        city: city.trim(),
        address: address.trim(),
        rwaContactName: contactName.trim() || undefined,
        rwaContactPhone: contactPhone.trim() || undefined,
        maxOutsideVehicles: Number(maxVehicles || 50),
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setName('');
          setAddress('');
          setContactName('');
          setContactPhone('');
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  const openEdit = (soc: SocietyItem) => {
    setEditTarget(soc);
    setEditQuota(String(soc.maxOutsideVehicles));
    setEditApproved(Boolean(soc.isPartnerApproved));
    setError(null);
  };

  const handleSaveEdit = () => {
    if (!editTarget) return;
    setError(null);
    updateSociety.mutate(
      {
        id: editTarget.id,
        payload: {
          maxOutsideVehicles: Number(editQuota || 0),
          isPartnerApproved: editApproved,
        },
      },
      {
        onSuccess: () => setEditTarget(null),
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Societies (RWA)"
        description="Manage partner housing societies, RWA contacts, and outside-vehicle quotas."
        actions={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setCreateOpen(true)}>
            <Plus size={14} /> Add Society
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
            Loading societies...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Building2 size={28} />}
            title="No partner societies yet"
            description="Onboard a residential society to manage RWA vehicle entry quotas."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Society</th>
                  <th>RWA Contact</th>
                  <th>Outside Vehicle Quota</th>
                  <th>Partner Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((soc) => (
                  <tr key={soc.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{soc.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)', marginTop: 2 }}>
                        {soc.address}, {soc.city}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{soc.rwaContactName || '—'}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
                        {soc.rwaContactPhone || ''}
                      </div>
                    </td>
                    <td className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                      {soc.maxOutsideVehicles} vehicles
                    </td>
                    <td>
                      <StatusBadge
                        status={soc.isPartnerApproved ? 'Approved Partner' : 'Pending'}
                        variant={soc.isPartnerApproved ? 'success' : 'warning'}
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(soc)}>
                        Manage Quota
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={createOpen} title="Add Partner Society" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <span className="field-label">Society Name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field-label">City</span>
            <input className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field-label">Address</span>
            <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} required />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label className="field">
              <span className="field-label">RWA Contact Name</span>
              <input className="input" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">RWA Contact Phone</span>
              <input className="input mono" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span className="field-label">Max Outside Vehicles</span>
            <input
              type="number"
              className="input mono"
              min={1}
              max={1000}
              value={maxVehicles}
              onChange={(e) => setMaxVehicles(e.target.value)}
            />
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={createSociety.isPending}>
              Create Society
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        title={`Manage ${editTarget?.name ?? ''}`}
        onClose={() => setEditTarget(null)}>
        <label className="field">
          <span className="field-label">Max Outside Vehicles</span>
          <input
            type="number"
            className="input mono"
            min={0}
            max={1000}
            value={editQuota}
            onChange={(e) => setEditQuota(e.target.value)}
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <input
            type="checkbox"
            checked={editApproved}
            onChange={(e) => setEditApproved(e.target.checked)}
          />
          <span>Partner Approved</span>
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setEditTarget(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={updateSociety.isPending}
            onClick={handleSaveEdit}>
            Save Changes
          </button>
        </div>
      </Modal>
    </div>
  );
}
