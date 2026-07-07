export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="navbar__brand-mark">&#9733;</span> MARQUEE
        </div>
        <p className="footer__tag">Every seat has a story. Find yours.</p>
        <p className="footer__meta">Built on the Movie Ticket &amp; Recommendation backend &mdash; {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
