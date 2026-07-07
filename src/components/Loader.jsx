export default function Loader({ label = 'Loading' }) {
  return (
    <div className="loader">
      <div className="loader__reel" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>{label}&hellip;</p>
    </div>
  );
}
