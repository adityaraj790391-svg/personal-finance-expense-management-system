import { Router } from "express";
import { getCurrencyRate, listCurrencies } from "../controllers/currencyController.js";
const router = Router();
router.get("/", listCurrencies);
router.get("/rate", getCurrencyRate);
export default router;
