import type { Server } from "socket.io";
import { cookieOptions } from "../constants";
import User from "../models/users.model";
import signupEmailQueue from "../queues/signupEmail.queue";
import { deleteCache, getAndDeleteCache, getCache, setCache } from "../redis/redisHelpers";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getAuthTokenFromCookies, verifyAuthToken } from "../utils/authToken";
import { generateCode } from "../utils/generateCode";
import validatePayload from "../utils/validatePayload";
import { forgotPasswordValidator, resendOTPValidator, resetPasswordValidator, userLoginValidator, userSignupValidator, 
verifyForgotPasswordOTPValidator, verifySignupOTPValidator } from "../validators/auth.validator";
import otpEmailQueue from "../queues/otpEmail.queue";

// Signup
const signup = asyncHandler(async (request, response, next) => {
    // Sanitize payload
    const { fullName, age, email, password } = validatePayload(userSignupValidator, request.body);

    // Find user
    let user = await User.findOne({ email }).select("fullName status").lean();
    if(user)
    {
        if(user.status !== "pending") throw new ApiError(409, "This email has already been taken");
        
        // Pass
        const message = `Please verify your email using the OTP we sent you`;
        request.body = { userId: user._id, fullName, email, message, statusCode: 200 };
        return next();
    }

    // Create user
    user = await User.create({ fullName, age, email, password });
    if(!user) throw new ApiError(500, "Failed to register your account");

    // Pass
    const message = `Signup successful! Please verify your email using the OTP we sent you`;
    request.body = { userId: user._id, fullName, email, message, statusCode: 201 };
    return next();
});

// Resend OTP
const resendOTP = asyncHandler(async (request, response, next) => {
    // Sanitize payload
    const { email } = validatePayload(resendOTPValidator, request.body);

    // Find user
    const user = await User.findOne({ email }).select("fullName status");
    if(!user) throw new ApiError(404, "User not found");
    if(user.status !== "pending") throw new ApiError(400, "Only pending accounts can request for OTP");
    
    // Pass
    const message = "We've resent the OTP to your email. Please verify your account";
    request.body = { userId: user._id, fullName: user.fullName, email, message, statusCode: 200 };
    return next();
});

// Generate OTP
const generateSignupOTP = asyncHandler(async (request, response) => {
    // Get metadata
    const { userId, fullName, email, message, statusCode } = request.body;

    // Generate OTP & nonce
    const { code: otp } = generateCode();
    const { code: nonce } = generateCode();

    // Store in redis
    const store = await setCache(`otp:signup:${otp}:nonce:${nonce}`, userId);
    if(!store) throw new ApiError(500, "Failed to store OTP in server");

    // Enqueue email
    await signupEmailQueue.add("signupOTP", { fullName, email, otp });

    // Response
    return response.status(statusCode).json(new ApiResponse(statusCode, { nonce }, message));
});

// Verify signup OTP
const verifySignupOTP = asyncHandler(async (request, response) => {
    // Sanitize payload
    const { otp, nonce } = validatePayload(verifySignupOTPValidator, request.body);

    // Get stored otp
    const userId = await getAndDeleteCache<string>(`otp:signup:${otp}:nonce:${nonce}`);
    if(!userId) throw new ApiError(400, "Invalid OTP");

    // Update
    const user = await User.findByIdAndUpdate(userId, { $set: { status: "active" } }, { returnDocument: "after" }).select("status");

    // Response
    return response.status(200).json(new ApiResponse(200, user, "Your account has been verified!"));
});

// Login
const login = asyncHandler(async (request, response, next) => {
    // Sanitize payload
    const { email, password } = validatePayload(userLoginValidator, request.body);

    // Find user
    const user = await User.findOne({ email }).select("fullName role password status");
    if(!user) throw new ApiError(400, "Invalid email or password");
    if(user.status === "pending")
    {
        // Pass
        const message = `Please verify your email using the OTP we sent you`;
        request.body = { userId: user._id, fullName: user.fullName, email, message, statusCode: 200 };
        return next();        
    }

    // Match password
    const isMatched = await user.matchPassword(password);
    if(!isMatched) throw new ApiError(400, "Invalid email or password");

    // Generate auth tokens
    const { accessToken, refreshToken } = await user.generateAuthTokens();

    // Response
    return response.status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, null, "Login successful"));
});

// Auth me
const authMe = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Response
    return response.status(200).json(new ApiResponse(200, { userId }, "Authenticated"));
});

// Refresh token
const refreshToken = asyncHandler(async (request, response) => {
    // Get & verify refresh token
    const token = getAuthTokenFromCookies(request, "refreshToken");
    const decoded = verifyAuthToken(token, "user", "refresh");
    const { _id: userId } = decoded;
    
    // Find user
    const user = await User.findById(userId).select("refreshToken status");
    if(!user) throw new ApiError(401, "Unauthorized! User not found associated with the refresh token");
    if(user.status === "pending") throw new ApiError(401, "Unauthorized! Your account is not eligible for login");

    // Validate refresh token
    if(!user.refreshToken) throw new ApiError(401, "Unauthorized! Session expired. Please login again");
    const isMatched = await user.matchRefreshToken(token);
    if(!isMatched) throw new ApiError(401, "Unauthorized! Refresh token mismatch");

    // Regenerate auth tokens
    const { accessToken, refreshToken } = await user.generateAuthTokens();

    // Response
    return response.status(201)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(201, null, "Auth tokens have been regenerated"));
});

// Logout
const logout = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Remove refresh token from DB
    const user = await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
    if(!user) throw new ApiError(500, "Failed to clear refresh token from DB");

    // Disconnect sockets
    const io: Server = request.app.get("io");
    io.in(userId).disconnectSockets();

    // Response
    return response.status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, null, "Logout successful"));
});

// Forgot password
const forgotPassword = asyncHandler(async (request, response) => {
    // Sanitize payload
    const { email } = validatePayload(forgotPasswordValidator, request.body);

    // Find and validate user
    const user = await User.findOne({ email }).select("gid fullName status").lean();
    if(!user) throw new ApiError(404, "User not found");
    if(user.status !== "active") throw new ApiError(403, "Only active accounts can make a password reset request");

    // Generate OTP & nonce
    const { code: OTP } = generateCode();
    const { code: nonce } = generateCode();

    // Store in redis
    const store = await setCache(`otp:forgot-password:${OTP}:nonce:${nonce}`, user._id);
    if(!store) throw new ApiError(500, "Failed to store OTP in server");

    // Send email in background
    await otpEmailQueue.add("sendOTP", { fullName: user.fullName, email, OTP });

    // Response
    return response.status(200).json(new ApiResponse(200, { nonce }, `We've sent you an OTP to your email ${email}`));
});

// Verify forgot password OTP
const verifyForgotPasswordOTP = asyncHandler(async (request, response) => {
    // Sanitize payload
    const { otp, nonce } = validatePayload(verifyForgotPasswordOTPValidator, request.body);

    // Get stored otp
    const userId = await getAndDeleteCache(`otp:forgot-password:${otp}:nonce:${nonce}`);
    if(!userId) throw new ApiError(400, "Invalid or expired OTP");

    // Generate nonce and save in server
    const { code } = generateCode();
    const store = await setCache(`forgot-password:nonce:${code}`, userId);
    if(!store) throw new ApiError(500, "Failed to store nonce in server");

    // Response
    return response.status(200).json(new ApiResponse(200, { nonce: code }, "OTP has been verified"));
});

// Reset password
const resetPassword = asyncHandler(async (request, response) => {
    // Sanitize payload
    const { nonce, newPassword } = validatePayload(resetPasswordValidator, request.body);

    // Get stored nonce
    const userId = await getCache(`forgot-password:nonce:${nonce}`);
    if(!userId) throw new ApiError(400, "Invalid or expired password reset session. Please verify your identity again");

    // Find user
    const user = await User.findById(userId).select("status password");
    if(!user) throw new ApiError(404, "User not found");
    if(user.status !== "active") throw new ApiError(403, "Only active accounts can reset password");

    // Prevent restting password as old password
    const matchPassword = await user.matchPassword(newPassword);
    if(matchPassword) throw new ApiError(400, "Your new password cannot be the same as your previous password");

    // Update password
    user.password = newPassword;
    await user.save();

    // Delete cache from redis
    await deleteCache(`forgot-password:nonce:${nonce}`);

    // Response
    return response.status(200).json(new ApiResponse(200, null, "Password has been reset successfully"));
});

export { signup, generateSignupOTP, resendOTP, verifySignupOTP, login, authMe, 
refreshToken, logout, forgotPassword, verifyForgotPasswordOTP, resetPassword };