import { useState } from 'react';
import { Building2, Lock, Mail } from 'lucide-react';
import { login } from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      onLoginSuccess(result.user);
    } catch (err) {
      setError(err.message || 'Gagal masuk ke sistem');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Building2 size={24} />
          </div>
          <div>
            <h1 className="login-brand-title">KontrakHub</h1>
            <p className="login-brand-subtitle">Sistem Monitoring Kontrakan Hj. Yuyun</p>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div>
            <label className="form-label">Email</label>
            <div className="input-wrapper">
              <Mail className="input-icon" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                placeholder="email@gmail.com"
              />
            </div>
          </div>

          <div>
            <label className="form-label">Kata Sandi</label>
            <div className="input-wrapper">
              <Lock className="input-icon" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <p className="login-hint">
          Jika backend belum aktif, login otomatis menggunakan mode demo/fixture.
        </p>
      </div>
    </div>
  );
}
