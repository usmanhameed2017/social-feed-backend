import { Router } from "express";
import { signup, generateSignupOTP, resendOTP, verifySignupOTP, login, authMe, 
refreshToken, logout, forgotPassword, verifyForgotPasswordOTP, resetPassword } from "../controllers/auth.controller";
import { authentication } from "../middlewares/auth.middleware";
import { expressRateLimit } from "../middlewares/rateLimit.middleware";

// Router instance
const authRouter = Router();

// Signup
authRouter.route("/signup").post(signup, generateSignupOTP);

// Resend OTP
authRouter.route("/security/resend-OTP").post(resendOTP, generateSignupOTP);

// Verify signup OTP
authRouter.route("/security/verify-OTP").post(verifySignupOTP);

// Login
authRouter.route("/login").post(expressRateLimit(10, 5, "Too many login attempts"), login, generateSignupOTP);

// Auth me
authRouter.route("/me").get(authentication, authMe);

// Refresh token
authRouter.route("/refreshToken").post(refreshToken);

// Logout
authRouter.route("/logout").post(authentication, logout);

// Forgot password
authRouter.route("/security/forgot-password").post(forgotPassword);

// Verify forgot OTP
authRouter.route("/security/verify-forgot-password-OTP").post(verifyForgotPasswordOTP);

// Reset password
authRouter.route("/security/reset-password").post(resetPassword);

export default authRouter;