import { ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '@/constants';
import { useSendOtp, useVerifyAdminOtp } from '@/hooks';
import { getErrorMessage } from '@/utils';

export function LoginPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('+91');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyAdminOtp();

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    sendOtp.mutate(phone.trim(), {
      onSuccess: (res) => {
        setDevOtp(res.data.devOtp ?? null);
        setStep('OTP');
      },
      onError: (err) => setError(getErrorMessage(err)),
    });
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    verifyOtp.mutate(
      { phone: phone.trim(), otp: otp.trim() },
      {
        onSuccess: () => navigate(ROUTES.DASHBOARD, { replace: true }),
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  };

  return (
    <div className="login-shell">
      <div className="login-rail">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark" style={{ width: 36, height: 36, fontSize: 16 }}>
            P
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{APP_CONFIG.NAME}</div>
            <div className="brand-sub">{APP_CONFIG.CONSOLE_TITLE}</div>
          </div>
        </div>

        <div style={{ maxWidth: 420 }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.2, margin: 0 }}>
            Trust, moderation &amp; marketplace control in one ledger.
          </h2>
          <p style={{ color: '#9aa5a0', fontSize: 14.5, lineHeight: 1.65, marginTop: 16 }}>
            Approve residential parking listings within SLA, verify KYC documents, resolve escrow
            disputes, process host payouts, and adjust live marketplace pricing.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#8b9691' }}>
          <ShieldCheck size={16} color="#22c55e" />
          <span>Role-gated access: SUPPORT, ADMIN &amp; SUPER_ADMIN only</span>
        </div>
      </div>

      <div className="login-main">
        <div className="login-card">
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>
              Sign in to console
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ps-ink-muted)' }}>
              {step === 'PHONE'
                ? 'Enter your authorized admin mobile number.'
                : `Enter the 6-digit verification code sent to ${phone}.`}
            </p>
          </div>

          {step === 'PHONE' ? (
            <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label className="field">
                <span className="field-label">Mobile Number</span>
                <input
                  className="input mono"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  required
                />
              </label>

              {error ? <div className="alert-error">{error}</div> : null}

              <button type="submit" className="btn btn-primary" disabled={sendOtp.isPending}>
                {sendOtp.isPending ? 'Sending OTP...' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {devOtp ? (
                <div className="alert-success">
                  Dev OTP: <strong className="mono">{devOtp}</strong>
                </div>
              ) : null}

              <label className="field">
                <span className="field-label">One-Time Passcode</span>
                <input
                  className="input mono"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  maxLength={6}
                  required
                  autoFocus
                />
              </label>

              {error ? <div className="alert-error">{error}</div> : null}

              <button type="submit" className="btn btn-primary" disabled={verifyOtp.isPending}>
                {verifyOtp.isPending ? 'Verifying...' : 'Verify & Enter Console'}
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setStep('PHONE');
                  setOtp('');
                  setError(null);
                }}>
                Use a different mobile number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
