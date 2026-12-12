import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { useFetch } from "../hooks/useFetch.js";
import Message from "../components/Message.jsx";

const EMPTY = {
  medicineName: "",
  batchNumber: "",
  distributor: "",
  expiryDate: "",
  quantity: "",
  unitCost: "",
};

// Used for both adding (no id) and editing (with id)
export default function BatchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const distributors = useFetch(api.getDistributors);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(!id);

  useEffect(() => {
    if (!id) return;
    api
      .getBatch(id)
      .then((batch) => {
        setForm({
          medicineName: batch.medicineName,
          batchNumber: batch.batchNumber,
          distributor: batch.distributor._id,
          expiryDate: batch.expiryDate.slice(0, 10),
          quantity: batch.quantity,
          unitCost: batch.unitCost,
        });
        setReady(true);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await (id ? api.updateBatch(id, form) : api.createBatch(form));
      navigate("/batches");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (!ready || !distributors.data) {
    return <Message error={error || distributors.error} loading />;
  }

  if (distributors.data.length === 0) {
    return (
      <p>
        Add a <Link to="/distributors">distributor</Link> before adding batches.
      </p>
    );
  }

  const field = (name, label, props) => (
    <label>
      {label}
      <input name={name} value={form[name]} onChange={handleChange} required {...props} />
    </label>
  );

  return (
    <>
      <h1>{id ? "Edit batch" : "Add batch"}</h1>
      <form className="stack" onSubmit={handleSubmit}>
        {field("medicineName", "Medicine name")}
        {field("batchNumber", "Batch number")}
        <label>
          Distributor
          <select name="distributor" value={form.distributor} onChange={handleChange} required>
            <option value="">Select a distributor</option>
            {distributors.data.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.returnWindowDays}-day window)
              </option>
            ))}
          </select>
        </label>
        {field("expiryDate", "Expiry date", { type: "date" })}
        {field("quantity", "Quantity", { type: "number", min: 1, step: 1 })}
        {field("unitCost", "Cost per unit (INR)", { type: "number", min: 0, step: "0.01" })}

        <Message error={error} />
        <button disabled={saving}>{saving ? "Saving..." : "Save batch"}</button>
      </form>
    </>
  );
}
