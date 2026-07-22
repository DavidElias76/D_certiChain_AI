import express from "express"
import type { Router } from "express"
import type { RateLimitRequestHandler } from "express-rate-limit"
import rateLimit from "express-rate-limit"
import { 
    signInController, 
    signUpController, 
    verifyController, 
    signOutController, 
    updateWalletController 
} from "../controllers/auth.controller"

import { authMiddleware } from "../middlewares/auth.middleware"

const authRoutes: Router = express.Router()

const authRateLimiter: RateLimitRequestHandler = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: "Too many login attempts, please try again later. Refresh the page" },
    standardHeaders: true,
    legacyHeaders: false,
})

authRoutes.post('/login', authRateLimiter, signInController)
authRoutes.post("/register", authRateLimiter,signUpController)
authRoutes.get('/verify', authMiddleware, verifyController)
authRoutes.post('/logout', authMiddleware, signOutController)
authRoutes.put('/wallet', authMiddleware, updateWalletController) // This updates the wallet

export default authRoutes;