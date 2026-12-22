import { type Application } from "express";
import authRouter from "./auth.route";
import postRouter from "./posts.route";

// Prefix
const prefix = `/api/v1`;

// Register user routes
const registerUserRoutes = (app: Application) => {
    app.use(`${prefix}/auth`, authRouter);
    app.use(`${prefix}/posts`, postRouter);
};

export { registerUserRoutes };