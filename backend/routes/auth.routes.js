import express from "express";
import { signup,login,refreshAccessToken,logout} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import {
  authLimiter,
  refreshLimiter,
} from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/signup",authLimiter,signup);
router.post("/login", authLimiter,login);
router.post("/refresh",refreshLimiter,refreshAccessToken);
router.post("/logout",protect,logout);
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});
export default router;