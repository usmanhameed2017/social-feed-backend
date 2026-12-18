import type { Socket, ExtendedError } from "socket.io";
import cookie from "cookie";
import cookieParser from "cookie-parser";
import { verify, JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import type { UserJwtPayload } from "../types/users.types";

// Socket authentication
const socketAuthentication = (socket: Socket, next: (error?: ExtendedError) => void) => {
    try
    {
        // Get raw cookie
        const rawCookie = socket.handshake.headers.cookie;
        if(!rawCookie) return next();

        // Get access token
        const accessToken = cookie.parseCookie(rawCookie).accessToken;
        if(!accessToken) return next();

        // Decode access token
        const decodedToken = cookieParser.signedCookie(accessToken, process.env.COOKIE_PARSER_SECRET!);
        if(!decodedToken) return next(new Error("Invalid signed cookie"));

        // Verify access token
        const user = verify(decodedToken, process.env.ACCESS_TOKEN_SECRET!);
        if(typeof user === "string") return next(new Error("Invalid access token"));

        // Attach ID
        socket.data.userId = (user as UserJwtPayload)._id;
        return next();
    }
    catch(error)
    {
        if(error instanceof TokenExpiredError) return next(new Error(`Socket authentication error! Access token has expired: ${error.message}`));
        if(error instanceof JsonWebTokenError) return next(new Error(`Socket authentication error! Invalid access token: ${error.message}`));
        return next(error instanceof Error ? error : new Error(`Socket authentication failed: ${error}`));
    }
};

// Socket interceptor
const socketInterceptor = (socket: Socket, next: (error?: ExtendedError) => void) => {
    try
    {
        const { userId } = socket.data;
        if(userId) socket.join(userId);
        return next();
    }
    catch(error)
    {
        return next(error instanceof Error ? error : new Error("Socket authentication failed"));
    }
};

export { socketAuthentication, socketInterceptor };