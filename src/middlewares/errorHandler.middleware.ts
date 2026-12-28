import { environment } from "../constants";
import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import ApiError from "../utils/ApiError";
import { MulterError } from "multer";
import { MongooseError } from "mongoose";
const { isLocal } = environment;

const errorHandler: ErrorRequestHandler = (error: unknown, request: Request, response: Response, next: NextFunction) => {
    // API Error
    if(error instanceof ApiError)
    {
        // Extract metadata
        const { statusCode, message, data, success } = error;
        const stack = error.stack || "No stack trace found";

        // Response
        return response.status(statusCode).json({ statusCode, message, data, success, ...(isLocal && { stack }) });
    }

    // Mongoose Error
    if(error instanceof MongooseError)
    {
        return response.status(400).json({ 
            statusCode: 400,
            message: error.message, 
            data: null, 
            success: false,
            ...(isLocal && { stack: error.stack || "No stack trace found" })
        });
    }

    // Multer Error
    if(error instanceof MulterError)
    {
        return response.status(400).json({ 
            statusCode: 400, 
            message: error.message, 
            data: null, 
            success: false,
            ...(isLocal && { stack: error.stack || "No stack trace found" })
        });         
    }

    // Native Error
    if(error instanceof Error)
    {
        return response.status(500).json({
            statusCode: 500,
            message: isLocal ? error.message : "Something went wrong! Please try again later.",
            data: null,
            success: false,
            ...(isLocal && { stack: error.stack || "No stack trace found" })
        });
    }

    // Fallback response for unexpected errors - (Third-party libraries)
    return response.status(500).json({ 
        statusCode: 500, 
        message: "Unexpected error occur! Please try again later", 
        data: null,
        success: false
    });
};

export default errorHandler;