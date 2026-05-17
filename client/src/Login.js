import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'invalid credentials');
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
      background: 'radial-gradient(ellipse at 50% 0%, rgba(124,106,247,0.06) 0%, transparent 60%)',
    }}>
      <div className="fade-up" style={{ width: '100%', maxWidth: '400px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'var(--accent-dim)',
            border: '1px solid rgba(124,106,247,0.3)',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', margin: '0 auto 16px',
          }}>🔐</div>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: '28px', fontWeight: 400, color: 'var(--text)' }}>
            Welcome back
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '6px' }}>
            // sign in to your journal
          </p>
        </div>

        {/* Card */}
        <div className="card">
          {error && (
            <div className="alert alert-error">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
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
                autoFocus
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
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              style={{ marginTop: '8px', padding: '12px' }}
              disabled={loading}
            >
              {loading ? (
                <><div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} /> signing in...</>
              ) : (
                'sign in →'
              )}
            </button>
          </form>

          <hr className="divider" />

          <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text3)' }}>
            no account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-lt)', textDecoration: 'none' }}>
              register here →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
