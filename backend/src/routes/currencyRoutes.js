import { Router } from "express";
import { getCurrencyRates } from "../controllers/currencyController.js";
const router = Router();
router.get("/rates", getCurrencyRates);
export default router;
