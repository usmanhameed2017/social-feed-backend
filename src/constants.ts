import type { CookieOptions } from "express";
import type { CookieLabelNames } from "./types/common.types";
import type { ServerOptions } from "socket.io";
import { SignOptions } from "jsonwebtoken";

// Port
const PORT = Number(process.env.PORT) || 8000;

// Environment config
const isProduction = process.env.NODE_ENV === "production";
const isStaging = process.env.NODE_ENV === "staging";
const isLocal = process.env.NODE_ENV === "local";
const environment = { isProduction, isStaging, isLocal };

// Frontend URL
const frontendURL = String(process.env.FRONTEND_URL);

// Cors options
const corsOptions = {
    origin: [frontendURL],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

// Cookie options
const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isLocal ? false : true,
    signed: true,
    maxAge: 1000 * 60 * 60 * 24 * 90,
    sameSite: isLocal ? "lax" : "none",
    path: "/"
};

// Cookie label names
const cookieLabelNames: CookieLabelNames = {
    accessToken: "Access Token",
    refreshToken: "Refresh Token",
    adminAccessToken: "Admin Access Token",
    adminRefreshToken: "Admin Refresh Token"
};

// Socket IO options type
const socketOptions: Pick<ServerOptions, "cors" | "transports" | "cookie"> = {
    cors: corsOptions,
    transports: ["websocket"],
    cookie: true
};

// Auth token mode config
const authTokenMode = {
    user: {
        access: {
            secret: String(process.env.ACCESS_TOKEN_SECRET),
            expiry: process.env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"]
        },
        refresh: {
            secret: String(process.env.REFRESH_TOKEN_SECRET),
            expiry: process.env.REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"]
        }
    },

    admin: {
        access: {
            secret: String(process.env.ADMIN_ACCESS_TOKEN_SECRET),
            expiry: process.env.ADMIN_ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"]
        },
        refresh: {
            secret: String(process.env.ADMIN_REFRESH_TOKEN_SECRET),
            expiry: process.env.ADMIN_REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"]
        }
    }
};

export { 
    PORT,
    environment,
    corsOptions,
    cookieOptions,
    cookieLabelNames,
    socketOptions,
    authTokenMode
}