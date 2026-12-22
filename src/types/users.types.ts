import type { JwtPayload } from "jsonwebtoken";
import type { ObjectId } from "mongoose";

// User interface
interface UserInterface {
    readonly _id: ObjectId;
    fullName: string;
    age: number;
    email: string;
    password: string;
    status: "pending" | "active" | "suspended";
    refreshToken: string;

    // Match password
    matchPassword(password: string): Promise<boolean>;

    // Generate auth token
    generateAuthTokens(): Promise<{ accessToken: string; refreshToken: string; }>;

    // Match refresh token
    matchRefreshToken(refreshToken: string): Promise<boolean>;
}

// User token payload
type UserTokenPayload = {
    _id: string;
    role: string;
};

// Combine token claims with JWT payload type
type UserJwtPayload = JwtPayload & UserTokenPayload;

export type { UserInterface, UserTokenPayload, UserJwtPayload };