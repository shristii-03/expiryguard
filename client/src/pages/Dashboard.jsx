import { api } from "../api/client.js";
import { useFetch } from "../hooks/useFetch.js";
import Message from "../components/Message.jsx";
import BatchTable from "../components/BatchTable.jsx";
import { formatMoney, STATUS_LABELS } from "../utils/format.js";

export default function Dashboard() {
  const { data, error, loading } = useFetch(api.getDashboard);

  if (!data) return <Message error={error} loading={loading} />;

  const { summary, urgent } = data;
  const atRisk = summary.return_now.value + summary.upcoming.value;

  return (
    <>
      <h1>Dashboard</h1>
      <p>
        Money at risk that can still be recovered: <strong>{formatMoney(atRisk)}</strong>
      </p>
      <div className="cards">
        {Object.entries(summary).map(([status, { count, value }]) => (
          <div key={status} className={`card ${status}`}>
            <span>{STATUS_LABELS[status]}</span>
            <strong>{count}</strong>
            {status !== "returned" && <span>{formatMoney(value)}</span>}
          </div>
        ))}
      </div>
      <h2>Return now</h2>
      {urgent.length ? <BatchTable batches={urgent} /> : <p>Nothing urgent today.</p>}
    </>
  );
}