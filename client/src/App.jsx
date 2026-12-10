// Temporary version to check the connection with the server
import { api } from "./api/client.js";
import { useFetch } from "./hooks/useFetch.js";

export default function App() {
  const { data, error, loading } = useFetch(api.getDashboard);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  return <h1>Batches to return now: {data.summary.return_now.count}</h1>;
}
