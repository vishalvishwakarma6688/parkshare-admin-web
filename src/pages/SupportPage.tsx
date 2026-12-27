import { Flag, LifeBuoy } from 'lucide-react';
import { useState } from 'react';
import { EmptyState, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { useAdminTickets, useFlaggedReviews, useModerateReview, useUpdateTicket } from '@/hooks';
import type { SupportTicketItem } from '@/types';
import { formatDateTime } from '@/utils';

export function SupportPage() {
  const [tab, setTab] = useState<'TICKETS' | 'REVIEWS'>('TICKETS');
  const ticketsQuery = useAdminTickets();
  const reviewsQuery = useFlaggedReviews();
  const updateTicket = useUpdateTicket();
  const moderateReview = useModerateReview();

  const [replyTarget, setReplyTarget] = useState<SupportTicketItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'>('RESOLVED');

  const tickets = ticketsQuery.data?.data ?? [];
  const reviews = reviewsQuery.data?.data ?? [];

  const handleReplySubmit = () => {
    if (!replyTarget) return;
    updateTicket.mutate(
      { id: replyTarget.id, status: replyStatus, adminReply: replyText.trim() || undefined },
      {
        onSuccess: () => {
          setReplyTarget(null);
          setReplyText('');
        },
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Support & Review Moderation"
        description="Respond to user help tickets and moderate flagged reviews."
      />

      <div style={{ marginBottom: 14 }}>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn${tab === 'TICKETS' ? ' active' : ''}`}
            onClick={() => setTab('TICKETS')}>
            Support Tickets ({tickets.length})
          </button>
          <button
            type="button"
            className={`tab-btn${tab === 'REVIEWS' ? ' active' : ''}`}
            onClick={() => setTab('REVIEWS')}>
            Flagged Reviews ({reviews.length})
          </button>
        </div>
      </div>

      <div className="card">
        {tab === 'TICKETS' ? (
          tickets.length === 0 ? (
            <EmptyState
              icon={<LifeBuoy size={28} />}
              title="No support tickets"
              description="User inquiries submitted via the mobile Help Center appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>User</th>
                    <th>Subject</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t.id}>
                      <td className="mono" style={{ fontWeight: 600 }}>{t.ticketCode}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{t.user?.name ?? 'User'}</div>
                        <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>{t.user?.phone}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{t.subject}</div>
                        <div style={{ fontSize: 12, color: 'var(--ps-ink-muted)', maxWidth: 280 }}>{t.message}</div>
                      </td>
                      <td><StatusBadge status={t.priority} variant={t.priority === 'URGENT' ? 'danger' : 'neutral'} /></td>
                      <td><StatusBadge status={t.status} /></td>
                      <td style={{ fontSize: 12, color: 'var(--ps-ink-secondary)' }}>{formatDateTime(t.createdAt)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setReplyTarget(t);
                            setReplyText(t.adminReply ?? '');
                            setReplyStatus('RESOLVED');
                          }}>
                          Reply
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={<Flag size={28} />}
            title="No flagged reviews"
            description="Reviews reported as abusive will appear here for moderation."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reviewer</th>
                  <th>Reviewee</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>{r.reviewer?.name ?? 'User'}</td>
                    <td>{r.reviewee?.name ?? 'User'}</td>
                    <td className="mono" style={{ fontWeight: 600 }}>{r.rating} / 5</td>
                    <td style={{ maxWidth: 320 }}>{r.comment ?? '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => moderateReview.mutate({ id: r.id, action: 'APPROVE' })}>
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => moderateReview.mutate({ id: r.id, action: 'DELETE' })}>
                          Delete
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

      <Modal open={Boolean(replyTarget)} title={`Reply to ${replyTarget?.ticketCode ?? ''}`} onClose={() => setReplyTarget(null)}>
        <label className="field">
          <span className="field-label">Status</span>
          <select
            className="select"
            value={replyStatus}
            onChange={(e) => setReplyStatus(e.target.value as 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED')}>
            <option value="IN_PROGRESS">IN PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Admin Reply</span>
          <textarea
            className="textarea"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a clear response sent to the user..."
          />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setReplyTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleReplySubmit}>Save Reply</button>
        </div>
      </Modal>
    </div>
  );
}
