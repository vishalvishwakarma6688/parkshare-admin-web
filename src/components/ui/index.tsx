import type { ReactNode } from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function StatusBadge({ status, variant }: { status: string; variant?: BadgeVariant }) {
  const inferred: BadgeVariant =
    variant ??
    (/ACTIVE|APPROVED|COMPLETED|PAID|RESOLVED|HOST_VERIFIED|VERIFIED|TRUSTED/.test(status)
      ? 'success'
      : /PENDING|REQUESTED|OPEN|UNDER_REVIEW|IN_PROGRESS/.test(status)
        ? 'warning'
        : /REJECTED|CANCELLED|BANNED|FAILED|DISPUTED|SUSPENDED/.test(status)
          ? 'danger'
          : /CONFIRMED|CHECKED_IN|PROCESSING|CHECKED_OUT/.test(status)
            ? 'info'
            : 'neutral');

  return <span className={`badge badge-${inferred}`}>{status.replace(/_/g, ' ')}</span>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {description ? <p className="page-desc">{description}</p> : null}
      </div>
      {actions ? <div style={{ display: 'flex', gap: 8 }}>{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <div style={{ opacity: 0.65 }}>{icon}</div>
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
