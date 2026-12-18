import type { Request, RequestHandler, Response, NextFunction } from "express";

const asyncHandler = (fn: RequestHandler) => {
    return async (request: Request, response: Response, next: NextFunction) => {
        try 
        {
            await fn(request, response, next);
        } 
        catch(error) 
        {
            console.log(error);
            return next(error);
        }
    };
};

export default asyncHandler;