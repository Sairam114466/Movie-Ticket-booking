import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page page--narrow">
      <div className="not-found">
        <p className="hero__eyebrow">Sold Out</p>
        <h1>404</h1>
        <p>This screen doesn&rsquo;t exist. Let&rsquo;s get you back to the lobby.</p>
        <Link to="/" className="btn btn--primary">Back to Now Showing</Link>
      </div>
    </div>
  );
}
