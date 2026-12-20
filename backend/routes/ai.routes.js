import express from "express";
import { protect } from "../middlewares/auth.middleware.js";

import {
  getHint,
  debugCode,
  explainCode,
  analyzeComplexity,
  identifyPattern,
} from "../controllers/ai.controller.js";
import { aiLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/hint", aiLimiter, protect, getHint);

router.post("/debug", aiLimiter, protect, debugCode);

router.post("/explain", aiLimiter, protect, explainCode);

router.post("/complexity", aiLimiter, protect, analyzeComplexity);

router.post("/pattern", aiLimiter, protect, identifyPattern);

export default router;
