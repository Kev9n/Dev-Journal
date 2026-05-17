import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { TOPICS, MOODS } from '../constants';

export default function LogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [log, setLog] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    duration: 0,
    solved: 0,
    mood: 'good',
    topics: [],
  });

  const fetchLog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/logs/${id}`);
      const data = response.data;
      setLog(data);
      setFormData({
        title: data.title,
        description: data.description || '',
        date: data.date,
        duration: data.duration || 0,
        solved: data.solved || 0,
        mood: data.mood || 'good',
        topics: data.topics || [],
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load entry.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const toggleTopic = (topic) => {
    setFormData((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter((t) => t !== topic)
        : [...prev.topics, topic],
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await api.put(`/logs/${id}`, formData);
      setLog(response.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this entry permanently?')) return;
    setDeleting(true);
    try {
      await api.delete(`/logs/${id}`);
      navigate('/logs');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete entry.');
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading entry…" />;
  }

  if (error && !log) {
    return (
      <section className="page-section">
        <div className="alert alert-error">{error}</div>
        <Link to="/logs" className="btn btn-ghost">Back to entries</Link>
      </section>
    );
  }

  if (!log) return null;

  return (
    <section className="page-section fade-up">
      {!isEditing && (
        <div className="log-detail-header">
          <Link to="/logs" className="btn btn-ghost btn-sm">← Back</Link>
          <div className="log-detail-actions">
            <button type="button" onClick={() => setIsEditing(true)} className="btn btn-primary btn-sm">
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="btn btn-danger btn-sm"
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {!isEditing ? (
        <div className="log-detail-view">
          <h1 className="log-detail-title">{log.title}</h1>
          <p className="log-detail-date">
            {new Date(log.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>

          <div className="log-detail-meta">
            {log.mood && (
              <span className="log-meta-chip">
                <span className={`mood-dot mood-${log.mood === 'okay' ? 'ok' : log.mood}`} />
                {log.mood}
              </span>
            )}
            {log.duration > 0 && <span className="log-meta-chip">{log.duration} min studied</span>}
            {log.solved > 0 && <span className="log-meta-chip">{log.solved} problems solved</span>}
          </div>

          {log.topics?.length > 0 && (
            <div className="log-item-tags log-detail-tags">
              {log.topics.map((t) => (
                <span key={t} className="badge badge-feat">{t}</span>
              ))}
            </div>
          )}

          <div className="log-detail-content">
            {log.description ? (
              log.description.split('\n').map((para, idx) => (
                para ? <p key={idx}>{para}</p> : <br key={idx} />
              ))
            ) : (
              <p className="empty-content">No content</p>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleUpdate} className="form form-wide">
          <div className="form-header">
            <h2>Edit entry</h2>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={() => { setIsEditing(false); setError(''); }}
                className="btn btn-ghost btn-sm"
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </div>

          <label>
            <span>Title</span>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </label>

          <label>
            <span>Date</span>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </label>

          <div className="form-row">
            <label>
              <span>Duration (min)</span>
              <input
                type="number"
                min="0"
                max="1440"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Problems solved</span>
              <input
                type="number"
                min="0"
                value={formData.solved}
                onChange={(e) => setFormData({ ...formData, solved: Number(e.target.value) })}
              />
            </label>
          </div>

          <label>
            <span>Mood</span>
            <select
              value={formData.mood}
              onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
            >
              {MOODS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </label>

          <div className="form-field">
            <span className="form-label">Topics</span>
            <div className="topic-chips">
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`topic-chip ${formData.topics.includes(topic) ? 'active' : ''}`}
                  onClick={() => toggleTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <label>
            <span>Content</span>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={12}
            />
          </label>
        </form>
      )}
    </section>
  );
}
