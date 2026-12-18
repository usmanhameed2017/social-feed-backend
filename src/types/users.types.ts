import type { JwtPayload } from "jsonwebtoken";

// User token payload
type UserTokenPayload = {
    _id: string;
    role: string;
};

type UserJwtPayload = JwtPayload & UserTokenPayload;

export type { UserTokenPayload, UserJwtPayload };