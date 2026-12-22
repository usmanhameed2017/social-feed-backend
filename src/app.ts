import express from "express";
import cors from "cors";
import { corsOptions, PORT, socketOptions } from "./constants";
import helmet from "helmet";
import errorHandler from "./middlewares/errorHandler.middleware";
import cookieParser from "cookie-parser";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import { socketAuthentication, socketInterceptor } from "./middlewares/socket.middleware";
import connectSocket from "./utils/connectSocket";
import { authInit } from "./middlewares/auth.middleware";
import { registerUserRoutes } from "./routes";

// Initialize express app
async function startApp()
{
    // Express app instance
    const app = express();

    // Middlewares
    app.use(helmet());
    app.use(cors(corsOptions));
    app.use(express.urlencoded({ extended: true, limit: "50kb" }));
    app.use(express.json({ limit: "50kb" }));
    app.use(cookieParser(process.env.COOKIE_PARSER_SECRET));
    app.use("/public", express.static(path.resolve("public")));
    app.use(authInit);

    // Create http server
    const server = http.createServer(app);

    // Bind with socket server
    const io = new Server(server, socketOptions);

    // Make io accessible to app
    app.set("io", io);

    // Socket middlewares
    io.use(socketAuthentication);
    io.use(socketInterceptor);

    // Socket connection
    connectSocket(io);

    // Register user routes
    registerUserRoutes(app);

    // Global error handling middleware
    app.use(errorHandler);

    // Start app
    server.on("error", (error) => console.log(`Failed to start a server ${error.message}`));
    server.listen(PORT, () => console.log(`Server is up and running on port ${PORT}`));
}

export default startApp;