export default function LoadingSpinner({ message = 'Loading...', inline = false }) {
  if (inline) {
    return (
      <div className="loading-inline">
        <div className="spinner spinner-sm" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <div className="loading-screen">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}
