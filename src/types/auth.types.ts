import type { AdminJwtPayload, AdminTokenPayload } from "./admin.types";
import type { UserJwtPayload, UserTokenPayload } from "./users.types";

// Auth token types
type AuthTokenType = "access" | "refresh";

// Map auth payload
type AuthPayloadMap = {
    user: UserJwtPayload,
    admin: AdminJwtPayload
};

// Map token payload
type TokenPayloadMap = {
    user: UserTokenPayload,
    admin: AdminTokenPayload
};

export type { AuthTokenType, AuthPayloadMap, TokenPayloadMap };