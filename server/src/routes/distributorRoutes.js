import { Router } from "express";
import {
  createDistributor,
  deleteDistributor,
  listDistributors,
  updateDistributor,
} from "../controllers/distributorController.js";

const router = Router();

router.route("/").get(listDistributors).post(createDistributor);
router.route("/:id").put(updateDistributor).delete(deleteDistributor);

export default router;