import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const TYPES = ['feature', 'bug fix', 'learning', 'refactor', 'planning', 'review'];
const MOODS = [
  { key: 'bad',   emoji: '😤', label: 'rough' },
  { key: 'okay',  emoji: '😐', label: 'okay' },
  { key: 'good',  emoji: '😊', label: 'good' },
  { key: 'great', emoji: '🚀', label: 'great' },
];
const TAGS = ['react', 'node', 'mongo', 'api', 'ui', 'auth', 'deploy', 'css', 'testing', 'db'];

export default function NewLog() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    content: '',
    type: 'feature',
    mood: 'good',
    tags: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleTag = (tag) =>
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('title is required'); return; }
    setError('');
    setLoading(true);
    try {
      await api.post('/logs', form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'could not save entry');
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="page-content">

      {/* Header */}
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginBottom: '4px' }}>
            // {dateStr} · {timeStr}
          </div>
          <h2 className="page-title">New entry</h2>
        </div>
        <Link to="/dashboard" className="btn btn-ghost">← back</Link>
      </div>

      {error && <div className="alert alert-error fade-up">⚠ {error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px', alignItems: 'start' }}>

          {/* ── Left: Main content ── */}
          <div className="fade-up fade-up-d1" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">title</label>
              <input
                className="form-input"
                style={{ fontSize: '15px', fontWeight: 600, padding: '12px 14px' }}
                placeholder="What did you build, fix, or learn?"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
                autoFocus
              />
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">notes</label>
              <textarea
                className="form-textarea"
                style={{ minHeight: '280px', lineHeight: 1.9 }}
                placeholder={`// describe your session...\n\nWhat problem were you solving?\nWhat approach did you take?\nWhat did you discover?\nWhat's next?`}
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              />
            </div>
          </div>

          {/* ── Right: Sidebar ── */}
          <div className="fade-up fade-up-d2" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Mood */}
            <div className="card-sm">
              <div className="section-label" style={{ marginBottom: '12px' }}>mood</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px' }}>
                {MOODS.map(m => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, mood: m.key }))}
                    style={{
                      padding: '8px 4px',
                      borderRadius: '7px',
                      border: '1px solid',
                      borderColor: form.mood === m.key ? 'rgba(124,106,247,0.5)' : 'var(--border)',
                      background: form.mood === m.key ? 'var(--accent-dim)' : 'var(--bg3)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div style={{ fontSize: '18px' }}>{m.emoji}</div>
                    <div style={{ fontSize: '9px', color: 'var(--text3)', marginTop: '3px', letterSpacing: '0.3px' }}>{m.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Type */}
            <div className="card-sm">
              <div className="section-label" style={{ marginBottom: '10px' }}>entry type</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {TYPES.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, type: t }))}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: form.type === t ? 'rgba(124,106,247,0.4)' : 'transparent',
                      background: form.type === t ? 'var(--accent-dim)' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      font: '12px var(--mono)',
                      color: form.type === t ? 'var(--accent-lt)' : 'var(--text2)',
                      transition: 'all 0.15s',
                    }}
                  >
                    {form.type === t ? '▸ ' : '  '}{t}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="card-sm">
              <div className="section-label" style={{ marginBottom: '10px' }}>tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {TAGS.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    style={{
                      padding: '3px 10px',
                      borderRadius: '4px',
                      border: '1px solid',
                      borderColor: form.tags.includes(tag) ? 'rgba(124,106,247,0.4)' : 'var(--border)',
                      background: form.tags.includes(tag) ? 'var(--accent-dim)' : 'var(--bg3)',
                      cursor: 'pointer',
                      font: '11px var(--mono)',
                      color: form.tags.includes(tag) ? 'var(--accent-lt)' : 'var(--text3)',
                      transition: 'all 0.12s',
                    }}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Save */}
            <button
              type="submit"
              className="btn btn-success btn-full"
              style={{ padding: '13px' }}
              disabled={loading}
            >
              {loading ? (
                <><div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px', borderTopColor: '#051a0f' }} /> saving...</>
              ) : (
                'save entry ✓'
              )}
            </button>

            <p style={{ fontSize: '10px', color: 'var(--text3)', textAlign: 'center' }}>
              entry will be timestamped automatically
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
