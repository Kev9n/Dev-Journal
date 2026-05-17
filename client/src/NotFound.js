import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '40px 20px',
    }}>
      <div className="fade-up" style={{ fontFamily: 'var(--mono)', color: 'var(--text3)', fontSize: '11px', marginBottom: '16px', letterSpacing: '1px' }}>
        // error 404
      </div>
      <h1 className="fade-up fade-up-d1 page-title" style={{ fontSize: '64px', marginBottom: '16px' }}>
        404
      </h1>
      <p className="fade-up fade-up-d2" style={{ color: 'var(--text2)', fontSize: '13px', marginBottom: '32px' }}>
        this page doesn't exist in your journal
      </p>
      <Link to="/" className="btn btn-ghost fade-up fade-up-d3">← back to home</Link>
    </div>
  );
}
