import { type Application } from "express";
import authRouter from "./auth.route";

// Prefix
const prefix = `/api/v1`;

// Register user routes
const registerUserRoutes = (app: Application) => {
    app.use(`${prefix}/auth`, authRouter);
};

export { registerUserRoutes };