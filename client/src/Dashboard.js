import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const TYPE_BADGE = {
  'feature':  'feat',
  'bug fix':  'bug',
  'learning': 'learn',
  'refactor': 'refac',
  'planning': 'plan',
  'review':   'plan',
};

const MOOD_CLASS = {
  great: 'mood-great', good: 'mood-good', okay: 'mood-ok', bad: 'mood-bad',
};

function LogCard({ log, onDelete }) {
  const [confirm, setConfirm] = useState(false);

  const badgeKey = TYPE_BADGE[log.type] || 'plan';

  return (
    <div className="card fade-up" style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      gap: '12px',
      alignItems: 'start',
      marginBottom: '10px',
      transition: 'border-color 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
          <span className={`badge badge-${badgeKey}`}>{log.type || 'entry'}</span>
          {log.tags?.map(t => (
            <span key={t} style={{
              fontSize: '10px', color: 'var(--text3)',
              background: 'var(--bg4)', padding: '1px 7px', borderRadius: '3px',
            }}>#{t}</span>
          ))}
        </div>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '5px', lineHeight: 1.3 }}>
          {log.title}
        </h3>
        {log.content && (
          <p style={{ fontSize: '12px', color: 'var(--text2)', lineHeight: 1.7 }}>
            {log.content.length > 160 ? log.content.slice(0, 160) + '…' : log.content}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
        <div className={`mood-dot ${MOOD_CLASS[log.mood] || 'mood-ok'}`} title={log.mood} />
        <span style={{ fontSize: '10px', color: 'var(--text3)', whiteSpace: 'nowrap' }}>
          {new Date(log.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
        </span>
        {!confirm ? (
          <button onClick={() => setConfirm(true)} className="btn btn-danger" style={{ padding: '3px 8px', fontSize: '10px' }}>
            delete
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '4px' }}>
            <button onClick={() => onDelete(log._id)} className="btn btn-danger" style={{ padding: '3px 8px', fontSize: '10px' }}>
              sure?
            </button>
            <button onClick={() => setConfirm(false)} className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: '10px' }}>
              no
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [logsRes, statsRes] = await Promise.all([
          api.get('/logs'),
          api.get('/stats').catch(() => ({ data: null })),
        ]);
        setLogs(logsRes.data || []);
        setStats(statsRes.data);
      } catch (err) {
        setError('failed to load your logs');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/logs/${id}`);
      setLogs(prev => prev.filter(l => l._id !== id));
    } catch {
      setError('could not delete log');
    }
  };

  const filtered = filter === 'all' ? logs : logs.filter(l => l.type === filter);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>loading your journal...</span>
      </div>
    );
  }

  return (
    <div className="page-content">

      {/* ── Greeting ── */}
      <div className="fade-up" style={{ marginBottom: '32px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', letterSpacing: '0.5px', marginBottom: '4px' }}>
            // {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <h2 className="page-title">
            {greeting()}, {user?.username || 'dev'}.
          </h2>
        </div>
        <Link to="/new" className="btn btn-primary">
          + new entry
        </Link>
      </div>

      {error && <div className="alert alert-error fade-up">⚠ {error}</div>}

      {/* ── Stats Row ── */}
      {stats && (
        <div className="fade-up fade-up-d1" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
          marginBottom: '36px',
        }}>
          <div className="stat-card">
            <div className="stat-label">total logs</div>
            <div className="stat-value accent">{stats.totalLogs ?? logs.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">this week</div>
            <div className="stat-value">{stats.thisWeek ?? '—'}</div>
            <div className="stat-meta up">↑ active</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">streak</div>
            <div className="stat-value amber">🔥 {stats.streak ?? '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">avg mood</div>
            <div className="stat-value">{stats.avgMood ?? '—'}</div>
          </div>
        </div>
      )}

      {/* No stats fallback */}
      {!stats && logs.length > 0 && (
        <div className="fade-up fade-up-d1" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
          marginBottom: '36px',
        }}>
          <div className="stat-card">
            <div className="stat-label">total logs</div>
            <div className="stat-value accent">{logs.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">this week</div>
            <div className="stat-value">
              {logs.filter(l => {
                const d = new Date(l.createdAt);
                const now = new Date();
                const diff = (now - d) / (1000 * 60 * 60 * 24);
                return diff <= 7;
              }).length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">bug fixes</div>
            <div className="stat-value green">{logs.filter(l => l.type === 'bug fix').length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">features</div>
            <div className="stat-value">{logs.filter(l => l.type === 'feature').length}</div>
          </div>
        </div>
      )}

      {/* ── Log List ── */}
      <div className="fade-up fade-up-d2">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div className="section-label" style={{ margin: 0, padding: 0, border: 'none' }}>recent entries</div>

          {/* Filter pills */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {['all', 'feature', 'bug fix', 'learning', 'refactor'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '4px 11px', borderRadius: '5px', border: '1px solid',
                  fontSize: '11px', cursor: 'pointer', fontFamily: 'var(--mono)',
                  transition: 'all 0.15s',
                  background: filter === f ? 'var(--accent-dim)' : 'transparent',
                  color: filter === f ? 'var(--accent-lt)' : 'var(--text3)',
                  borderColor: filter === f ? 'rgba(124,106,247,0.3)' : 'var(--border)',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No entries yet</h3>
            <p>{filter !== 'all' ? `No ${filter} entries found.` : "Start logging your dev sessions — even 2 lines is enough."}</p>
            <Link to="/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
              write your first entry →
            </Link>
          </div>
        ) : (
          filtered.map((log, i) => (
            <div key={log._id} style={{ animationDelay: `${i * 0.04}s` }}>
              <LogCard log={log} onDelete={handleDelete} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
