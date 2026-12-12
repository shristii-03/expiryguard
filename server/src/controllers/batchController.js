import mongoose from "mongoose";
import Batch from "../models/Batch.js";
import Distributor from "../models/Distributor.js";
import { findBatchViews, toBatchView } from "../services/batchService.js";
import { STATUSES } from "../services/batchStatus.js";
import { parseDateOnly } from "../utils/dates.js";
import { httpError } from "../utils/httpError.js";
import { escapeRegex } from "../utils/escapeRegex.js";

// Only these fields can be set by the client, so "status" cannot be forced
async function readBatchInput(body = {}) {
  const { medicineName, batchNumber, distributor, quantity, unitCost } = body;
  const input = { medicineName, batchNumber, distributor, quantity, unitCost };

  if (body.expiryDate) {
    input.expiryDate = parseDateOnly(body.expiryDate);
    if (!input.expiryDate) {
      throw httpError(400, "Expiry date must be a real date (YYYY-MM-DD)");
    }
  } else {
    input.expiryDate = undefined;
  }

  if (distributor) {
    const exists =
      mongoose.isValidObjectId(distributor) &&
      (await Distributor.exists({ _id: distributor }));
    if (!exists) throw httpError(400, "Selected distributor does not exist");
  }

  return input;
}

async function findOrFail(id) {
  const batch = await Batch.findById(id).populate("distributor");
  if (!batch) throw httpError(404, "Batch not found");
  return batch;
}

export async function listBatches(req, res) {
  const { search, status } = req.query;
  const filter = {};

  if (typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ medicineName: pattern }, { batchNumber: pattern }];
  }

  if (status && !STATUSES.includes(status)) {
    throw httpError(400, "Unknown status filter");
  }

  const batches = await findBatchViews(filter);

  // Status is calculated, not stored, so it is filtered after reading
  res.json(status ? batches.filter((b) => b.currentStatus === status) : batches);
}

export async function getBatch(req, res) {
  res.json(toBatchView(await findOrFail(req.params.id)));
}

export async function createBatch(req, res) {
  const batch = await Batch.create(await readBatchInput(req.body));
  await batch.populate("distributor");
  res.status(201).json(toBatchView(batch));
}

export async function updateBatch(req, res) {
  const batch = await findOrFail(req.params.id);
  if (batch.status === "returned") {
    throw httpError(409, "A returned batch cannot be edited");
  }

  const input = await readBatchInput(req.body);
  if (Number(input.quantity) < batch.returnedQuantity) {
    throw httpError(400, `Quantity cannot be less than the ${batch.returnedQuantity} units already returned`);
  }

  batch.set(input);
  await batch.save();
  await batch.populate("distributor");
  res.json(toBatchView(batch));
}

export async function returnBatch(req, res) {
  const batch = await findOrFail(req.params.id);
  const { currentStatus, remainingQuantity } = toBatchView(batch);

  if (currentStatus === "returned") {
    throw httpError(409, "This batch has already been returned");
  }
  if (currentStatus === "expired" || currentStatus === "window_missed") {
    throw httpError(409, "The return window for this batch has closed");
  }

  // No quantity in the request means "return everything that is left"
  const quantity = req.body?.quantity === undefined ? remainingQuantity : req.body.quantity;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > remainingQuantity) {
    throw httpError(400, `Quantity must be a whole number from 1 to ${remainingQuantity}`);
  }

  batch.returnedQuantity += quantity;
  if (batch.returnedQuantity === batch.quantity) {
    batch.status = "returned";
    batch.returnedAt = new Date();
  }
  await batch.save();
  res.json(toBatchView(batch));
}

export async function deleteBatch(req, res) {
  const batch = await findOrFail(req.params.id);
  await batch.deleteOne();
  res.status(204).end();
}