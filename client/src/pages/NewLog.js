import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { TOPICS, MOODS } from '../constants';

const today = new Date().toISOString().split('T')[0];

export default function NewLog() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: today,
    duration: 60,
    solved: 0,
    mood: 'good',
    topics: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const toggleTopic = (topic) => {
    setForm((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter((t) => t !== topic)
        : [...prev.topics, topic],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/logs', form);
      navigate(`/logs/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create entry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-section fade-up">
      <div className="page-header">
        <h2>New entry</h2>
        <p>Document your progress, study time, and what you learned</p>
      </div>

      <form className="form form-wide" onSubmit={handleSubmit}>
        <label>
          <span>Title</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What did you work on today?"
            required
          />
        </label>

        <label>
          <span>Date</span>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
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
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
            />
          </label>
          <label>
            <span>Problems solved</span>
            <input
              type="number"
              min="0"
              value={form.solved}
              onChange={(e) => setForm({ ...form, solved: Number(e.target.value) })}
            />
          </label>
        </div>

        <label>
          <span>Mood</span>
          <select
            value={form.mood}
            onChange={(e) => setForm({ ...form, mood: e.target.value })}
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
                className={`topic-chip ${form.topics.includes(topic) ? 'active' : ''}`}
                onClick={() => toggleTopic(topic)}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <label>
          <span>Entry</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What did you learn? What was challenging?"
            rows={10}
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Creating…' : 'Create entry'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-ghost"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
