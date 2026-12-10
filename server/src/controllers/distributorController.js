import Distributor from "../models/Distributor.js";
import Batch from "../models/Batch.js";
import { httpError } from "../utils/httpError.js";

// Only these fields can be set by the client
function pickFields(body = {}) {
  return { name: body.name, returnWindowDays: body.returnWindowDays };
}

async function findOrFail(id) {
  const distributor = await Distributor.findById(id);
  if (!distributor) throw httpError(404, "Distributor not found");
  return distributor;
}

export async function listDistributors(req, res) {
  res.json(await Distributor.find().sort({ name: 1 }));
}

export async function createDistributor(req, res) {
  const distributor = await Distributor.create(pickFields(req.body));
  res.status(201).json(distributor);
}

export async function updateDistributor(req, res) {
  const distributor = await findOrFail(req.params.id);
  distributor.set(pickFields(req.body));
  await distributor.save();
  res.json(distributor);
}

export async function deleteDistributor(req, res) {
  const distributor = await findOrFail(req.params.id);

  if (await Batch.exists({ distributor: distributor._id })) {
    throw httpError(409, "Delete this distributor's batches first");
  }

  await distributor.deleteOne();
  res.status(204).end();
}