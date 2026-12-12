export default function Message({ error, loading }) {
  if (error) return <p className="error" role="alert">{error}</p>;
  if (loading) return <p>Loading...</p>;
  return null;
}
