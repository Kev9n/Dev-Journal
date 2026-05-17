import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      background: 'radial-gradient(ellipse at 50% 0%, rgba(52,211,153,0.04) 0%, transparent 60%)',
    }}>
      <div className="fade-up" style={{ width: '100%', maxWidth: '420px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'var(--green-dim)',
            border: '1px solid rgba(52,211,153,0.25)',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', margin: '0 auto 16px',
          }}>✦</div>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: '28px', fontWeight: 400, color: 'var(--text)' }}>
            Start your log
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '6px' }}>
            // create your developer journal
          </p>
        </div>

        <div className="card">
          {error && (
            <div className="alert alert-error">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label">username</label>
              <input
                className="form-input"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="kevindev"
                required
                autoFocus
              />
            </div>

            <div className="form-field">
              <label className="form-label">email</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@dev.io"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">password</label>
              <input
                className="form-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="min 6 characters"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-success btn-full"
              style={{ marginTop: '8px', padding: '12px' }}
              disabled={loading}
            >
              {loading ? (
                <><div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px', borderTopColor: '#051a0f' }} /> creating account...</>
              ) : (
                'create account →'
              )}
            </button>
          </form>

          <hr className="divider" />

          <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text3)' }}>
            already have one?{' '}
            <Link to="/login" style={{ color: 'var(--accent-lt)', textDecoration: 'none' }}>
              sign in →
            </Link>
          </p>
        </div>

        {/* Fine print */}
        <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text3)', marginTop: '20px', lineHeight: 1.7 }}>
          your data stays yours. no tracking, no ads.
        </p>
      </div>
    </div>
  );
}
