import { Router } from "express";
import { listGoals, createGoal, updateGoal, contributeToGoal, deleteGoal } from "../controllers/savingsController.js";
const router = Router();
router.route("/").get(listGoals).post(createGoal);
router.post("/:id/contribute", contributeToGoal);
router.route("/:id").put(updateGoal).delete(deleteGoal);
export default router;
