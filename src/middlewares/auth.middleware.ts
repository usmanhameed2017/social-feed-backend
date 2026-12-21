import { getAuthTokenFromCookies, verifyAuthToken } from "../utils/authToken";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

// Initialize auth object
const authInit = asyncHandler((request, _, next) => {
    request.auth = {};
    return next();
});

// Authentication
const authentication = asyncHandler(async (request, _, next) => {
    // Get & verify access token
    const token = getAuthTokenFromCookies(request, "accessToken");
    const user = verifyAuthToken(token, "user", "access");

    // Pass through
    request.auth.user = user;
    return next();
});

// Authorization based on role
const authorization = (roles: string[] = []) => {
    return asyncHandler((request, _, next) => {
        // Extract user payload
        const user = request.auth.user;

        if(!user) throw new ApiError(401, "Unauthorized!");
        if(!user.role || !roles.includes(user.role)) throw new ApiError(403, "Access denied!");
        return next();
    });
};

export { authInit, authentication, authorization };