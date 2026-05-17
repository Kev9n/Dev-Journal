import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewLog from './pages/NewLog';
import Logs from './pages/Logs';
import LogDetail from './pages/LogDetail';
import NotFound from './pages/NotFound';
import './App.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner message="Checking session…" />;
  return user ? children : <Navigate to="/login" replace />;
}

function Page({ children }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}

function AppRoutes() {
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);

  const closeNav = () => setNavOpen(false);

  return (
    <>
      <header className="App-header">
        <NavLink to="/" className="brand" onClick={closeNav}>
          <span className="brand-mark">DJ</span>
          <div>
            <h1>DevJournal</h1>
            <p>your dev log, always on</p>
          </div>
        </NavLink>

        <button
          type="button"
          className="nav-toggle"
          aria-label={navOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={navOpen}
          onClick={() => setNavOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`app-nav ${navOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeNav}>home</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" onClick={closeNav}>dashboard</NavLink>
              <NavLink to="/logs" onClick={closeNav}>entries</NavLink>
              <NavLink to="/new" onClick={closeNav}>+ new entry</NavLink>
              <div className="nav-avatar" title={user.username}>
                {(user.username || 'U')[0].toUpperCase()}
              </div>
              <button type="button" className="nav-logout-btn" onClick={() => { logout(); closeNav(); }}>
                logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeNav}>login</NavLink>
              <NavLink to="/register" onClick={closeNav}>register</NavLink>
            </>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/login" element={<Page><Login /></Page>} />
          <Route path="/register" element={<Page><Register /></Page>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Page><Dashboard /></Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/new"
            element={
              <ProtectedRoute>
                <Page><NewLog /></Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/logs"
            element={
              <ProtectedRoute>
                <Page><Logs /></Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/logs/:id"
            element={
              <ProtectedRoute>
                <Page><LogDetail /></Page>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Page><NotFound /></Page>} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="App">
            <AppRoutes />
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
