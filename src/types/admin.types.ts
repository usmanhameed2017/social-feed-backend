import type { JwtPayload } from "jsonwebtoken";

// Admin token payload
type AdminTokenPayload = {
    _id: string;
    role: string;
    permissions: string[];
};

// Combine token claims with JWT payload type
type AdminJwtPayload = JwtPayload & AdminTokenPayload;

export type { AdminTokenPayload, AdminJwtPayload };