import { Router } from "express";
import {
  createBatch,
  deleteBatch,
  getBatch,
  listBatches,
  returnBatch,
  updateBatch,
} from "../controllers/batchController.js";

const router = Router();

router.route("/").get(listBatches).post(createBatch);
router.route("/:id").get(getBatch).put(updateBatch).delete(deleteBatch);
router.patch("/:id/return", returnBatch);

export default router;
