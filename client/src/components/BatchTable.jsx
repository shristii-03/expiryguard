import { Link } from "react-router-dom";
import { formatDate, formatMoney, STATUS_LABELS } from "../utils/format.js";

// Action buttons appear only when the parent passes the handlers
export default function BatchTable({ batches, onReturn, onDelete }) {
  const showActions = Boolean(onReturn && onDelete);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Batch</th>
            <th>Distributor</th>
            <th>Expiry</th>
            <th>Return by</th>
            <th>Qty left</th>
            <th>Value</th>
            <th>Status</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {batches.map((batch) => {
            const canReturn = ["return_now", "upcoming", "safe"].includes(batch.currentStatus);
            return (
              <tr key={batch._id}>
                <td>{batch.medicineName}</td>
                <td>{batch.batchNumber}</td>
                <td>{batch.distributor.name}</td>
                <td>{formatDate(batch.expiryDate)}</td>
                <td>{formatDate(batch.lastReturnDate)}</td>
                <td>{batch.remainingQuantity} of {batch.quantity}</td>
                <td>{formatMoney(batch.value)}</td>
                <td>
                  <span className={`badge ${batch.currentStatus}`}>
                    {STATUS_LABELS[batch.currentStatus]}
                  </span>
                </td>
                {showActions && (
                  <td className="actions">
                    {canReturn && <button onClick={() => onReturn(batch)}>Return units</button>}
                    {batch.status !== "returned" && (
                      <Link to={`/batches/${batch._id}/edit`}>Edit</Link>
                    )}
                    <button className="danger" onClick={() => onDelete(batch)}>Delete</button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}