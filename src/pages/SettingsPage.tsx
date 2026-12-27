import { Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/ui';
import { useAdminConfigs, useAdminFaqs, useCreateFaq, useDeleteFaq, useUpdateConfig } from '@/hooks';

export function SettingsPage() {
  const configsQuery = useAdminConfigs();
  const updateConfig = useUpdateConfig();
  const faqsQuery = useAdminFaqs();
  const createFaq = useCreateFaq();
  const deleteFaq = useDeleteFaq();

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const [category, setCategory] = useState('Host');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const configs = configsQuery.data?.data ?? [];
  const faqs = faqsQuery.data?.data ?? [];

  const handleSaveConfig = (key: string, currentVal: unknown, description?: string | null) => {
    const raw = drafts[key] ?? String(currentVal);
    let parsed: unknown = raw;
    if (raw === 'true') parsed = true;
    else if (raw === 'false') parsed = false;
    else if (raw !== '' && !Number.isNaN(Number(raw))) parsed = Number(raw);

    updateConfig.mutate(
      { key, value: parsed, description: description ?? undefined },
      {
        onSuccess: () => {
          setSavedKey(key);
          setTimeout(() => setSavedKey(null), 2000);
        },
      }
    );
  };

  const handleAddFaq = () => {
    if (question.trim().length < 5 || answer.trim().length < 5) return;
    createFaq.mutate(
      { category, question: question.trim(), answer: answer.trim(), sortOrder: faqs.length + 1 },
      {
        onSuccess: () => {
          setQuestion('');
          setAnswer('');
        },
      }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Pricing Configuration & FAQs"
        description="Live marketplace rules read dynamically by pricing, refunds, EV billing, and payouts."
      />

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Config Key</th>
                <th>Description</th>
                <th>Value</th>
                <th style={{ textAlign: 'right' }}>Save</th>
              </tr>
            </thead>
            <tbody>
              {configs.map((c) => (
                <tr key={c.key}>
                  <td className="mono" style={{ fontWeight: 600, fontSize: 12 }}>{c.key}</td>
                  <td style={{ color: 'var(--ps-ink-secondary)', fontSize: 12.5 }}>{c.description ?? '—'}</td>
                  <td>
                    <input
                      className="input mono"
                      style={{ width: 160, height: 34 }}
                      value={drafts[c.key] ?? String(c.value)}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [c.key]: e.target.value }))}
                    />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${savedKey === c.key ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => handleSaveConfig(c.key, c.value, c.description)}>
                      <Save size={13} /> {savedKey === c.key ? 'Saved' : 'Update'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Help Center FAQs ({faqs.length})</h2>

        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
          <label className="field">
            <span className="field-label">Category</span>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Host">Host</option>
              <option value="Seeker">Seeker</option>
              <option value="Safety">Safety</option>
              <option value="Payments">Payments</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Question</span>
            <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="How do refunds work?" />
          </label>
          <label className="field">
            <span className="field-label">Answer</span>
            <input className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Refunds depend on cancellation timing..." />
          </label>
          <button type="button" className="btn btn-primary" onClick={handleAddFaq}>
            <Plus size={15} /> Add FAQ
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {faqs.map((faq) => (
            <div
              key={faq.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 8,
                background: '#faf9f6',
                border: '1px solid #e5e3dc',
              }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ps-success)', textTransform: 'uppercase' }}>
                  {faq.category}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{faq.question}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ps-ink-secondary)', marginTop: 2 }}>{faq.answer}</div>
              </div>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteFaq.mutate(faq.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
