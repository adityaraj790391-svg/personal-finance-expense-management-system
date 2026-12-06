import { Router } from "express";
import { getReportOverview } from "../controllers/reportController.js";
const router = Router();
router.get("/overview", getReportOverview);
export default router;
