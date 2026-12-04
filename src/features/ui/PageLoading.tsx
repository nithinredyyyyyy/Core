export function PageLoading() {
  return (
    <div
      className="page-content route-loading"
      role="status"
      aria-live="polite"
    >
      <span className="loading-mark" aria-hidden="true" />
      <b>Loading CORE ESPORTS</b>
      <span>Preparing this page…</span>
    </div>
  );
}
