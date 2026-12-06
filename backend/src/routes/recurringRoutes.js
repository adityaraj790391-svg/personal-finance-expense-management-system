import { Router } from "express";
import { listRecurring, createRecurring, updateRecurring, deleteRecurring } from "../controllers/recurringController.js";
const router = Router();
router.route("/").get(listRecurring).post(createRecurring);
router.route("/:id").put(updateRecurring).delete(deleteRecurring);
export default router;
