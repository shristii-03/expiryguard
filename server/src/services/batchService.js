import Batch from "../models/Batch.js";
import { describeBatch } from "./batchStatus.js";

// Adds the calculated fields to a batch whose distributor has been populated
export function toBatchView(batch) {
  const plain = batch.toObject();
  return { ...plain, ...describeBatch(plain, plain.distributor.returnWindowDays) };
}

export async function findBatchViews(filter = {}) {
  const batches = await Batch.find(filter).populate("distributor");
  return batches.map(toBatchView).sort((a, b) => a.lastReturnDate - b.lastReturnDate);
}
