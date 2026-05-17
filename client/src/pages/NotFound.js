import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-content">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="button">
        Return Home
      </Link>
    </section>
  );
}
