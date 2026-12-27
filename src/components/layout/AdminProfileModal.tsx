import { LogOut, Moon, Phone, Sun, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui';
import { useChangeAdminPhone, useSendOtp, useUpdateAdminProfile } from '@/hooks';
import { useAuthStore, useThemeStore } from '@/store';
import { getErrorMessage } from '@/utils';

interface AdminProfileModalProps {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

type TabKey = 'profile' | 'phone';

export function AdminProfileModal({ open, onClose, onLogout }: AdminProfileModalProps) {
  const user = useAuthStore((s) => s.user);
  const { theme, setTheme } = useThemeStore();

  const updateProfile = useUpdateAdminProfile();
  const sendOtp = useSendOtp();
  const changePhone = useChangeAdminPhone();

  const [tab, setTab] = useState<TabKey>('profile');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newPhone, setNewPhone] = useState('+91');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setNewPhone('+91');
    setOtp('');
    setOtpSent(false);
    setDevOtp(null);
    setMessage(null);
    setTab('profile');
  }, [open, user]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    updateProfile.mutate(
      {
        name: name.trim() || undefined,
        email: email.trim() || undefined,
      },
      {
        onSuccess: () => setMessage({ type: 'success', text: 'Profile updated successfully.' }),
        onError: (err) => setMessage({ type: 'error', text: getErrorMessage(err) }),
      }
    );
  };

  const handleSendPhoneOtp = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const trimmed = newPhone.trim();
    if (trimmed.length < 10) {
      setMessage({ type: 'error', text: 'Enter a valid mobile number with country code.' });
      return;
    }
    sendOtp.mutate(
      { phone: trimmed, purpose: 'PHONE_CHANGE' },
      {
        onSuccess: (res) => {
          setDevOtp(res.data.devOtp ?? null);
          setOtpSent(true);
          setMessage({ type: 'success', text: `Verification code sent to ${trimmed}.` });
        },
        onError: (err) => setMessage({ type: 'error', text: getErrorMessage(err) }),
      }
    );
  };

  const handleVerifyPhoneChange = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    changePhone.mutate(
      { newPhone: newPhone.trim(), otp: otp.trim() },
      {
        onSuccess: () => {
          setOtpSent(false);
          setOtp('');
          setDevOtp(null);
          setMessage({ type: 'success', text: 'Mobile number updated successfully.' });
        },
        onError: (err) => setMessage({ type: 'error', text: getErrorMessage(err) }),
      }
    );
  };

  return (
    <Modal open={open} title="Admin Account" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div className="profile-avatar" style={{ width: 38, height: 38, fontSize: 15 }}>
            {(user?.name?.[0] ?? 'A').toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ps-ink)' }}>
              {user?.name || 'Admin'}
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: 'var(--ps-ink-muted)' }}>
              {user?.phone} • {user?.role}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ alignSelf: 'flex-start' }}>
        <button
          type="button"
          className={`tab-btn${tab === 'profile' ? ' active' : ''}`}
          onClick={() => {
            setTab('profile');
            setMessage(null);
          }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <User size={13} /> Profile
          </span>
        </button>
        <button
          type="button"
          className={`tab-btn${tab === 'phone' ? ' active' : ''}`}
          onClick={() => {
            setTab('phone');
            setMessage(null);
          }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Phone size={13} /> Change Mobile
          </span>
        </button>
      </div>

      {message ? (
        <div className={message.type === 'success' ? 'alert-success' : 'alert-error'}>
          {message.text}
        </div>
      ) : null}

      {tab === 'profile' ? (
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <span className="field-label">Full Name</span>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Email Address</span>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@parkshare.in"
            />
          </label>

          {/* Theme Switcher inside Profile */}
          <div className="field">
            <span className="field-label">Appearance</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTheme('light')}>
                <Sun size={14} /> Light Theme
              </button>
              <button
                type="button"
                className={`btn btn-sm ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTheme('dark')}>
                <Moon size={14} /> Dark Theme
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
              <LogOut size={14} /> Sign Out
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Close
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={updateProfile.isPending}>
                {updateProfile.isPending ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      ) : !otpSent ? (
        <form onSubmit={handleSendPhoneOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 12.5, color: 'var(--ps-ink-muted)' }}>
            Current mobile: <strong className="mono" style={{ color: 'var(--ps-ink)' }}>{user?.phone}</strong>
          </div>
          <label className="field">
            <span className="field-label">New Mobile Number</span>
            <input
              className="input mono"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+919876543210"
              required
            />
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={sendOtp.isPending}>
              {sendOtp.isPending ? 'Sending...' : 'Send OTP'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyPhoneChange} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {devOtp ? (
            <div className="alert-success">
              Dev OTP: <strong className="mono">{devOtp}</strong>
            </div>
          ) : null}
          <label className="field">
            <span className="field-label">Enter 6-digit OTP</span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setDevOtp(null);
              }}>
              Change number
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={changePhone.isPending}>
              {changePhone.isPending ? 'Updating...' : 'Verify & Update'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
