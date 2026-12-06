import { Router } from "express";
import { listBudgets, createBudget, updateBudget, deleteBudget } from "../controllers/budgetController.js";
const router = Router();
router.route("/").get(listBudgets).post(createBudget);
router.route("/:id").put(updateBudget).delete(deleteBudget);
export default router;
