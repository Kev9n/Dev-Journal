import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { TOPICS, MOODS } from '../constants';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [moodFilter, setMoodFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (topicFilter !== 'all') params.set('topic', topicFilter);
      if (moodFilter !== 'all') params.set('mood', moodFilter);
      params.set('limit', '100');

      const response = await api.get(`/logs?${params.toString()}`);
      setLogs(response.data.logs || []);
      setTotal(response.data.total ?? 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load entries.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, topicFilter, moodFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchLogs, 300);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const handleDelete = async (logId) => {
    if (!window.confirm('Delete this entry permanently?')) return;
    setDeletingId(logId);
    try {
      await api.delete(`/logs/${logId}`);
      setLogs((prev) => prev.filter((log) => log._id !== logId));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch {
      setError('Failed to delete entry.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="page-section fade-up">
      <div className="page-header">
        <div>
          <h2>My entries</h2>
          <p>
            {loading ? 'Loading…' : `${total} journal ${total === 1 ? 'entry' : 'entries'}`}
          </p>
        </div>
        <Link to="/new" className="btn btn-primary btn-sm">+ New entry</Link>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          placeholder="Search title or description…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
          aria-label="Search entries"
        />
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="filter-select"
          aria-label="Filter by topic"
        >
          <option value="all">All topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value)}
          className="filter-select"
          aria-label="Filter by mood"
        >
          <option value="all">All moods</option>
          {MOODS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <LoadingSpinner message="Loading your entries…" />}

      {!loading && logs.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>No entries found</h3>
          <p>
            {searchTerm || topicFilter !== 'all' || moodFilter !== 'all'
              ? 'Try adjusting your filters.'
              : 'Create your first journal entry to get started.'}
          </p>
          <Link to="/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Create entry
          </Link>
        </div>
      )}

      {!loading && logs.length > 0 && (
        <div className="logs-grid fade-up-d1">
          {logs.map((log) => (
            <article key={log._id} className="log-card">
              <div className="log-header">
                <h3 className="log-title">{log.title}</h3>
                <span className="log-date">{new Date(log.date).toLocaleDateString()}</span>
              </div>

              {log.mood && (
                <div className="log-card-meta">
                  <span className={`mood-dot mood-${log.mood === 'okay' ? 'ok' : log.mood}`} />
                  <span className="log-meta-text">{log.mood}</span>
                  {log.duration > 0 && (
                    <span className="log-meta-text">{log.duration} min</span>
                  )}
                </div>
              )}

              <p className="log-excerpt">
                {log.description && log.description.length > 100
                  ? `${log.description.substring(0, 100)}…`
                  : log.description || 'No description'}
              </p>

              {log.topics?.length > 0 && (
                <div className="log-item-tags">
                  {log.topics.map((t) => (
                    <span key={t} className="badge badge-feat">{t}</span>
                  ))}
                </div>
              )}

              <div className="log-actions">
                <Link to={`/logs/${log._id}`} className="btn btn-ghost btn-sm">
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(log._id)}
                  className="btn btn-danger btn-sm"
                  disabled={deletingId === log._id}
                >
                  {deletingId === log._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
