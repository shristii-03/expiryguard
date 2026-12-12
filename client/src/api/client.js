// The only file that calls fetch, so errors are handled in one place
async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that it is running.");
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.message || "Cannot reach the server. Check that it is running.");
  }
  return data;
}

export const api = {
  getDashboard: () => request("/dashboard"),
  getBatches: (query) => request(`/batches?${new URLSearchParams(query)}`),
  getBatch: (id) => request(`/batches/${id}`),
  createBatch: (body) => request("/batches", { method: "POST", body }),
  updateBatch: (id, body) => request(`/batches/${id}`, { method: "PUT", body }),
  returnBatch: (id, quantity) =>
    request(`/batches/${id}/return`, { method: "PATCH", body: { quantity } }),
  deleteBatch: (id) => request(`/batches/${id}`, { method: "DELETE" }),
  getDistributors: () => request("/distributors"),
  createDistributor: (body) => request("/distributors", { method: "POST", body }),
  updateDistributor: (id, body) => request(`/distributors/${id}`, { method: "PUT", body }),
  deleteDistributor: (id) => request(`/distributors/${id}`, { method: "DELETE" }),
};