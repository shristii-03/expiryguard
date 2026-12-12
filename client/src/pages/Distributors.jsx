import { useState } from "react";
import { api } from "../api/client.js";
import { useFetch } from "../hooks/useFetch.js";
import Message from "../components/Message.jsx";

const EMPTY = { name: "", returnWindowDays: "" };

export default function Distributors() {
  const { data, error, loading, reload } = useFetch(api.getDistributors);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function stopEditing() {
    setEditingId(null);
    setForm(EMPTY);
  }

  // Runs a change, shows any error, then refreshes the list
  async function runAction(action) {
    setActionError("");
    try {
      await action();
      reload();
      return true;
    } catch (e) {
      setActionError(e.message);
      return false;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const saved = await runAction(() =>
      editingId ? api.updateDistributor(editingId, form) : api.createDistributor(form)
    );
    if (saved) stopEditing();
  }

  function handleDelete(distributor) {
    if (!window.confirm(`Delete ${distributor.name}?`)) return;
    runAction(async () => {
      await api.deleteDistributor(distributor._id);
      if (editingId === distributor._id) stopEditing();
    });
  }

  return (
    <>
      <h1>Distributors</h1>
      <form className="filters" onSubmit={handleSubmit}>
        <input
          name="name"
          aria-label="Distributor name"
          placeholder="Distributor name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="returnWindowDays"
          aria-label="Return window in days"
          placeholder="Return window (days)"
          type="number"
          min="0"
          step="1"
          value={form.returnWindowDays}
          onChange={handleChange}
          required
        />
        <button>{editingId ? "Update" : "Add"}</button>
        {editingId && <button type="button" onClick={stopEditing}>Cancel</button>}
      </form>

      <Message error={actionError || error} loading={loading && !data} />

      {data?.length === 0 && <p>No distributors yet.</p>}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Return before expiry</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d._id}>
                  <td>{d.name}</td>
                  <td>{d.returnWindowDays} days</td>
                  <td className="actions">
                    <button
                      onClick={() => {
                        setEditingId(d._id);
                        setForm({ name: d.name, returnWindowDays: d.returnWindowDays });
                      }}
                    >
                      Edit
                    </button>
                    <button className="danger" onClick={() => handleDelete(d)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}