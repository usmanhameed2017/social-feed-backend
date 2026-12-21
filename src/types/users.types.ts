import type { JwtPayload } from "jsonwebtoken";

// User token payload
type UserTokenPayload = {
    _id: string;
    role: string;
};

// Combine token claims with JWT payload type
type UserJwtPayload = JwtPayload & UserTokenPayload;

export type { UserTokenPayload, UserJwtPayload };