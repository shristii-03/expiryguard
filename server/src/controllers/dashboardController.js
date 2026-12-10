import { findBatchViews } from "../services/batchService.js";
import { summarize } from "../services/batchStatus.js";

export async function getDashboard(req, res) {
  const batches = await findBatchViews();
  const urgent = batches.filter((b) => b.currentStatus === "return_now");

  res.json({ summary: summarize(batches), urgent });
}
