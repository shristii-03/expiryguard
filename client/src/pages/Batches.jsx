import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { useFetch } from "../hooks/useFetch.js";
import Message from "../components/Message.jsx";
import BatchTable from "../components/BatchTable.jsx";
import { STATUS_LABELS } from "../utils/format.js";

export default function Batches() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [actionError, setActionError] = useState("");

  const load = useCallback(() => api.getBatches({ search, status }), [search, status]);
  const { data, error, loading, reload } = useFetch(load);

  async function runAction(question, action) {
    if (!window.confirm(question)) return;
    setActionError("");
    try {
      await action();
    } catch (e) {
      setActionError(e.message);
    }
    reload();
  }

  return (
    <>
      <div className="title-row">
        <h1>Batches</h1>
        <Link className="button" to="/batches/new">Add batch</Link>
      </div>

      <div className="filters">
        <input
          aria-label="Search"
          placeholder="Search medicine or batch number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <Message error={actionError || error} loading={loading && !data} />

      {data?.length === 0 && <p>No batches found.</p>}
      {data?.length > 0 && (
        <BatchTable
          batches={data}
          onReturn={(batch) =>
            runAction(`Mark ${batch.medicineName} (${batch.batchNumber}) as returned?`, () =>
              api.returnBatch(batch._id)
            )
          }
          onDelete={(batch) =>
            runAction(`Delete ${batch.medicineName} (${batch.batchNumber})?`, () =>
              api.deleteBatch(batch._id)
            )
          }
        />
      )}
    </>
  );
}
