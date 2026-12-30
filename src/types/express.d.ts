import type { ExpressRateLimitRequest } from "./common.types";
import { UserJwtPayload } from "./users.types";
import { AdminJwtPayload } from "./admin.types";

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