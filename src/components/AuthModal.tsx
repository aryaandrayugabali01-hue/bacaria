import { useState, type FormEvent } from 'react';
import { X, Mail, Lock, UserRound, Sparkles } from 'lucide-react';
import { api, type ParentUser } from '../lib/api';

type Props = { onClose: () => void; onAuth: (user: ParentUser) => void };
export default function AuthModal({ onClose, onAuth }: Props) {
  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const result = tab === 'register'
        ? await api.register({ email, password, displayName: name, parentConsent: consent })
        : await api.login({ email, password });
      onAuth(result.user); onClose();
    } catch (err) { setError(err instanceof Error ? err.message : 'Belum berhasil. Coba lagi.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" onClick={onClose} aria-label="Tutup"><X size={20}/></button>
        <div className="auth-sparkle"><Sparkles size={23}/></div>
        <span className="eyebrow">RUANG ORANG TUA</span>
        <h2 id="auth-title">Simpan petualangan <span>si kecil</span></h2>
        <p className="muted">Buat akun untuk menyimpan perkembangan belajar anak di semua perangkat.</p>
        <div className="auth-tabs"><button className={tab === 'register' ? 'active' : ''} onClick={() => setTab('register')}>Daftar</button><button className={tab === 'login' ? 'active' : ''} onClick={() => setTab('login')}>Masuk</button></div>
        <form onSubmit={submit} className="auth-form">
          {tab === 'register' && <label><span>Nama orang tua</span><div className="field-wrap"><UserRound size={18}/><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama panggilan" autoComplete="name" required minLength={2} maxLength={60}/></div></label>}
          <label><span>Email</span><div className="field-wrap"><Mail size={18}/><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" required/></div></label>
          <label><span>Kata sandi</span><div className="field-wrap"><Lock size={18}/><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" autoComplete={tab === 'register' ? 'new-password' : 'current-password'} required minLength={8}/></div></label>
          {tab === 'register' && <label className="consent-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required/><span>Saya orang tua/wali anak dan menyetujui penyimpanan profil serta perkembangan belajarnya.</span></label>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="primary-button full-width" disabled={busy || (tab === 'register' && !consent)}>{busy ? 'Memproses...' : tab === 'register' ? 'Buat akun orang tua' : 'Masuk ke BacaRia'}</button>
        </form>
        <p className="auth-footnote">Dengan mendaftar, orang tua menyetujui pengelolaan profil anak dan data perkembangan belajar.</p>
      </div>
    </div>
  );
}
