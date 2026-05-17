import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <section className="page-section home-hero fade-up">
      <h2 className="page-title">Welcome to DevJournal</h2>
      <p className="page-sub home-lead">
        Track study time, coding streaks, problems solved, and daily reflections — all in one place.
      </p>

      {user ? (
        <div className="home-actions">
          <p>
            Signed in as <strong>{user.username || user.email}</strong>
          </p>
          <div className="home-buttons">
            <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
            <Link to="/new" className="btn btn-ghost">New entry</Link>
          </div>
        </div>
      ) : (
        <div className="home-actions">
          <p>Sign in to start logging your development journey.</p>
          <div className="home-buttons">
            <Link to="/login" className="btn btn-primary">Login</Link>
            <Link to="/register" className="btn btn-ghost">Create account</Link>
          </div>
        </div>
      )}
    </section>
  );
}
