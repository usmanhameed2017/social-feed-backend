import type { UserJwtPayload, AdminJwtPayload } from "./auth.types";
import type { ExpressRateLimitRequest } from "./common.types";

declare global {
    namespace Express {
        // Request interface
        interface Request extends ExpressRateLimitRequest {
            auth: {
                user?: UserJwtPayload;
                admin?: AdminJwtPayload;
            }
        }
    }
};

export {};