import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Hero ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '80px 28px 60px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background glow */}
        <div style={{
          position: 'absolute',
          top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: '500px', height: '300px',
          background: 'radial-gradient(ellipse, rgba(124,106,247,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Eyebrow */}
        <div className="fade-up" style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '5px 14px', borderRadius: '20px',
          background: 'var(--accent-dim)',
          border: '1px solid rgba(124,106,247,0.25)',
          fontSize: '11px', color: 'var(--accent-lt)',
          letterSpacing: '0.5px', marginBottom: '28px',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          built for developers who reflect
        </div>

        {/* Headline */}
        <h1 className="fade-up fade-up-d1" style={{
          fontFamily: 'var(--serif)',
          fontSize: 'clamp(40px, 7vw, 72px)',
          fontWeight: 400,
          color: 'var(--text)',
          lineHeight: 1.05,
          letterSpacing: '-1px',
          maxWidth: '720px',
          marginBottom: '24px',
        }}>
          Your dev log,<br />
          <span style={{ color: 'var(--accent-lt)', fontStyle: 'italic' }}>actually useful.</span>
        </h1>

        {/* Subtext */}
        <p className="fade-up fade-up-d2" style={{
          fontSize: '14px',
          color: 'var(--text2)',
          maxWidth: '480px',
          lineHeight: 1.8,
          marginBottom: '40px',
        }}>
          Track what you built, fixed, and learned every day.
          Spot patterns in your productivity. Stay accountable to your streak.
        </p>

        {/* CTA */}
        <div className="fade-up fade-up-d3" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              go to dashboard →
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-lg">
                start journaling →
              </Link>
              <Link to="/login" className="btn btn-ghost btn-lg">
                sign in
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ── Feature Strip ── */}
      <div className="fade-up fade-up-d4" style={{
        borderTop: '1px solid var(--border)',
        padding: '48px 28px',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
        }}>
          {[
            { icon: '📝', title: 'Daily logs', desc: 'Capture what you worked on, bugs you fixed, things you learned.' },
            { icon: '🔥', title: 'Streak tracking', desc: 'Build momentum. Your streak is visible every day you log.' },
            { icon: '📊', title: 'Mood analytics', desc: 'See how your energy correlates with your productivity over time.' },
            { icon: '🏷️', title: 'Tag & filter', desc: 'Tag entries as feature, bug fix, learning, or refactor — then filter.' },
          ].map((f, i) => (
            <div key={i} className="card-sm" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '20px' }}>{f.icon}</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>{f.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text2)', lineHeight: 1.7 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Terminal teaser ── */}
      <div style={{
        borderTop: '1px solid var(--border)',
        padding: '32px 28px',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%',
        paddingBottom: '60px',
      }}>
        <div className="card" style={{ fontFamily: 'var(--mono)', fontSize: '12px', lineHeight: '2' }}>
          <div style={{ color: 'var(--text3)', marginBottom: '8px', fontSize: '10px', letterSpacing: '1px' }}>// sample entry</div>
          <div><span style={{ color: 'var(--accent-lt)' }}>title:</span> <span style={{ color: 'var(--text)' }}>Fixed JWT refresh race condition</span></div>
          <div><span style={{ color: 'var(--accent-lt)' }}>type:</span>  <span style={{ color: 'var(--amber)' }}>bug fix</span></div>
          <div><span style={{ color: 'var(--accent-lt)' }}>mood:</span>  <span style={{ color: 'var(--green)' }}>😊 great</span></div>
          <div style={{ color: 'var(--text2)', marginTop: '8px', lineHeight: 1.8 }}>
            Tracked down a race condition in the token refresh logic. Two concurrent
            requests were both triggering refresh. Fixed with a mutex flag + queue.
            Took 3 hours but feels satisfying now.
          </div>
        </div>
      </div>
    </div>
  );
}
