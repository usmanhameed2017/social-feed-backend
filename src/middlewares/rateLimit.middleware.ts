import rateLimiter, { type RateLimitRequestHandler, type RateLimitExceededEventHandler } from "express-rate-limit";
import ApiError from "../utils/ApiError";

// Express rate limiter
const expressRateLimit = (minutes: number, maxRequests: number, message = "Too many requests!"): RateLimitRequestHandler => {
    // Configuration
    const limiter = rateLimiter({
        windowMs: minutes < 1 ? 1000 * 60 * 1 : 1000 * 60 * minutes,
        max: maxRequests < 1 ? 1 : maxRequests, // Max requests per IP per window
        handler: (request, response, next, options): RateLimitExceededEventHandler => {
            // Get reset time
            const resetTime = request.rateLimit.resetTime;
            const remainingMs = resetTime ? resetTime.getTime() - Date.now() : 0;
            const remainingMinutes = Math.ceil(remainingMs / 60000);

            throw new ApiError(429, `${message} Please try again after ${remainingMinutes} ${remainingMinutes > 1 ? "minutes" : "minute"}.`);
        }
    });
    return limiter;
};

export { expressRateLimit };