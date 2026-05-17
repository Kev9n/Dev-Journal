import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import StatsCharts from '../components/StatsCharts';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, logsRes] = await Promise.all([
          api.get('/stats'),
          api.get('/logs?limit=5'),
        ]);
        setStats(statsRes.data);
        setLogs(logsRes.data.logs || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const studyHours = Math.floor((stats?.totalMins || 0) / 60);
  const studyMinsRemainder = (stats?.totalMins || 0) % 60;

  return (
    <section className="page-section fade-up">
      <div className="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome back, {user?.username || user?.email || 'Developer'}.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link to="/new" className="btn btn-primary btn-sm">+ New entry</Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <LoadingSpinner message="Loading your dashboard..." />}

      {!loading && !error && (
        <>
          <div className="stats-grid fade-up-d1">
            <div className="stat-card">
              <div className="stat-label">Total entries</div>
              <div className="stat-value accent">{stats?.totalLogs ?? 0}</div>
              <div className="stat-meta">all time</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Current streak</div>
              <div className="stat-value green">{stats?.streak ?? 0}</div>
              <div className="stat-meta">days</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Study time</div>
              <div className="stat-value">
                {studyHours}
                <span className="stat-value-suffix">h</span>
                {studyMinsRemainder > 0 && (
                  <span className="stat-value-sub"> {studyMinsRemainder}m</span>
                )}
              </div>
              <div className="stat-meta">logged</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Problems solved</div>
              <div className="stat-value amber">{stats?.totalSolved ?? 0}</div>
              <div className="stat-meta">total</div>
            </div>
          </div>

          <div className="dashboard-section fade-up-d2">
            <StatsCharts stats={stats} />
          </div>

          <div className="dashboard-section fade-up-d3">
            <div className="section-header">
              <h3>Recent entries</h3>
              <Link to="/logs" className="btn btn-ghost btn-sm">
                View all →
              </Link>
            </div>

            {logs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3>No entries yet</h3>
                <p>Create your first journal entry to see it here.</p>
                <Link to="/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
                  Create entry
                </Link>
              </div>
            ) : (
              <div className="recent-logs">
                {logs.map((log) => (
                  <Link key={log._id} to={`/logs/${log._id}`} className="log-item">
                    <div className="log-item-header">
                      <span className="log-item-title">{log.title}</span>
                      <span className="log-item-date">
                        {new Date(log.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="log-item-excerpt">
                      {log.description
                        ? `${log.description.substring(0, 80)}${log.description.length > 80 ? '…' : ''}`
                        : 'No description'}
                    </p>
                    {log.topics?.length > 0 && (
                      <div className="log-item-tags">
                        {log.topics.slice(0, 3).map((t) => (
                          <span key={t} className="badge badge-feat">{t}</span>
                        ))}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
