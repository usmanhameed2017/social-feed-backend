import type { UserJwtPayload, UserTokenPayload } from "../types/users.types";
import jwt, { JsonWebTokenError, TokenExpiredError, verify, type SignOptions } from "jsonwebtoken";
import ApiError from "../utils/ApiError";
import { authTokenMode } from "../constants";
import type { TokenType } from "../types/auth.types";
import type { Request } from "express";
import type { AdminJwtPayload, AdminTokenPayload } from "../types/admin.types";
import type { CookieName } from "../types/common.types";

// Abstract base class
abstract class AuthService {
    protected abstract tokenType: TokenType;
    protected abstract secret: string;
    protected abstract expiry: SignOptions["expiresIn"];
    public abstract generateAuthToken(payload: UserTokenPayload): string;
    public abstract getAuthTokenFromCookies(request: Request, cookieName: CookieName): string;
    public abstract verifyAuthToken(token: string, tokenType: TokenType): UserJwtPayload | AdminJwtPayload;
}

// User auth token
class UserAuth extends AuthService {
    protected tokenType: TokenType;
    protected secret: string;
    protected expiry: SignOptions["expiresIn"];

    constructor(tokenType: TokenType)
    {
        super();
        this.tokenType = tokenType;
        this.secret = authTokenMode["user"][tokenType].secret;
        this.expiry = authTokenMode["user"][tokenType].expiry as SignOptions["expiresIn"];
    }

    // Generate auth token
    public generateAuthToken(payload: UserTokenPayload)
    {
        if(!this.expiry) throw new ApiError(500, `Missing expiry configuration for ${this.tokenType} token`);
        try
        {
            return jwt.sign(payload, this.secret, { expiresIn: this.expiry });
        }
        catch(error)
        {
            if(error instanceof JsonWebTokenError) throw new ApiError(500, error.message);
            throw error;
        }
    }

    // Get auth token from cookies
    public getAuthTokenFromCookies = (request: Request, cookieName: "accessToken" | "refreshToken"): string => {
        try
        {
            const token = request.signedCookies[cookieName] || request.cookies[cookieName];
            if(!token) throw new ApiError(401, `Unauthorized! ${this.tokenType} token is missing`);
            if(typeof token !== "string") throw new ApiError(401, `Unauthorized! Invalid ${this.tokenType} token`);
            return token;
        }
        catch(error)
        {
            console.log(`Failed to extract ${this.tokenType} token from cookies`, error);
            throw error;
        }
    };

    // Verify auth token
    public verifyAuthToken(token: string, tokenType: TokenType)
    {
        try
        {
            const decoded = verify(token, this.secret);
            if(typeof decoded === "string") throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token payload`);
            return decoded as UserJwtPayload;
        } 
        catch(error)
        {
            if(error instanceof TokenExpiredError) throw new ApiError(401, `Unauthorized! ${tokenType} token has expired`);
            if(error instanceof JsonWebTokenError) throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token`);
            throw error;
        }
    };    
}

// Admin auth token
class AdminAuth extends AuthService {
    protected tokenType: TokenType;
    protected secret: string;
    protected expiry: SignOptions["expiresIn"];

    constructor(tokenType: TokenType)
    {
        super();
        this.tokenType = tokenType;
        this.secret = authTokenMode["admin"][tokenType].secret;
        this.expiry = authTokenMode["admin"][tokenType].expiry as SignOptions["expiresIn"];
    }

    // Generate auth token
    public generateAuthToken(payload: AdminTokenPayload)
    {
        if(!this.expiry) throw new ApiError(500, `Missing expiry configuration for ${this.tokenType} token`);
        try
        {
            return jwt.sign(payload, this.secret, { expiresIn: this.expiry });
        }
        catch(error)
        {
            if(error instanceof JsonWebTokenError) throw new ApiError(500, error.message);
            throw error;
        }
    }

    // Get auth token from cookies
    getAuthTokenFromCookies = (request: Request, cookieName: "adminAccessToken" | "adminRefreshToken"): string => {
        try
        {
            const token = request.signedCookies[cookieName] || request.cookies[cookieName];
            if(!token) throw new ApiError(401, `Unauthorized! ${this.tokenType} token is missing`);
            if(typeof token !== "string") throw new ApiError(401, `Unauthorized! Invalid ${this.tokenType} token`);
            return token;
        }
        catch(error)
        {
            console.log(`Failed to extract ${this.tokenType} token from cookies`, error);
            throw error;
        }
    }

    // Verify auth token
    verifyAuthToken(token: string, tokenType: TokenType)
    {
        try
        {
            const decoded = verify(token, this.secret);
            if(typeof decoded === "string") throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token payload`);
            return decoded as AdminJwtPayload;
        } 
        catch(error)
        {
            if(error instanceof TokenExpiredError) throw new ApiError(401, `Unauthorized! ${tokenType} token has expired`);
            if(error instanceof JsonWebTokenError) throw new ApiError(401, `Unauthorized! Invalid ${tokenType} token`);
            throw error;
        }
    }
}

export { UserAuth, AdminAuth };