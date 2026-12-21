import crypto from "crypto";
import ApiError from "./ApiError";
import type { Request } from "express";
import { sign, JsonWebTokenError, TokenExpiredError, verify, type SignOptions } from "jsonwebtoken";
import { authTokenMode, cookieLabelNames } from "../constants";
import type { AuthTokenType, AuthPayloadMap, TokenPayloadMap } from "../types/auth.types";
import { CookieName } from "../types/common.types";

// Generate auth token
const generateAuthToken = <T extends keyof TokenPayloadMap>(payload: TokenPayloadMap[T], identityMode: T, tokenType: AuthTokenType, sessionId = crypto.randomUUID()) => {
    // Configure token secret & expiry
    const secret = authTokenMode[identityMode][tokenType].secret;
    const expiry = authTokenMode[identityMode][tokenType].expiry as SignOptions["expiresIn"];
    if(!expiry) throw new ApiError(500, `Missing expiry configuration for ${tokenType} token`);

    try
    {
        // Sign token
        return sign(payload, secret, { expiresIn: expiry, jwtid: sessionId });
    }
    catch(error)
    {
        if(error instanceof JsonWebTokenError) throw new ApiError(500, error.message);
        throw error;
    }
};

// Get auth token from cookies
const getAuthTokenFromCookies = (request: Request, cookieName: CookieName): string => {
    try
    {
        const token = request.signedCookies[cookieName] || request.cookies[cookieName];
        if(!token) throw new ApiError(401, `Unauthorized! ${cookieLabelNames[cookieName]} is missing`);
        if(typeof token !== "string") throw new ApiError(401, `Unauthorized! Invalid ${cookieLabelNames[cookieName]}`);
        return token;
    }
    catch(error)
    {
        console.log(`Failed to extract ${cookieLabelNames[cookieName]} from cookies`, error);
        throw error;
    }
};

// Get bearer token
const getBearerToken = (request: Request) => {
    try
    {
        // Get authorization metadata
        const authorization = request.headers["authorization"];
        if(!authorization) throw new ApiError(401, "Unauthorized! Bearer token is missing");

        // Validate
        const [scheme, token] = authorization.split(" ");
        if(!scheme || String(scheme).toLowerCase() !== "bearer") throw new ApiError(401, "Unauthorized! Invalid bearer token");
        if(!token) throw new ApiError(401, "Unauthorized! Bearer token is missing");

        return token;
    }
    catch(error)
    {
        throw error;
    }
};

// Verify auth token
const verifyAuthToken = <T extends keyof AuthPayloadMap>(token: string, identityMode: T, tokenType: AuthTokenType): AuthPayloadMap[T] => {
    // Configure token secret
    const secret = authTokenMode[identityMode][tokenType].secret;
    try
    {
        const decoded = verify(token, secret);
        if(typeof decoded === "string") throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token payload`);
        return decoded as AuthPayloadMap[T];
    } 
    catch(error)
    {
        if(error instanceof TokenExpiredError) throw new ApiError(401, `Unauthorized! ${tokenType} token has expired`);
        if(error instanceof JsonWebTokenError) throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token`);
        throw error;
    }
};

export { generateAuthToken, getAuthTokenFromCookies, getBearerToken, verifyAuthToken };