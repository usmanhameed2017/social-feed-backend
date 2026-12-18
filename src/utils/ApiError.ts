class ApiError<T = null> extends Error
{
    public statusCode: number;
    public data: T | null;
    public success: boolean;

    constructor(statusCode: number, message = "Something went wrong", data: T | null = null, stack = "")
    {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
        this.success = false;

        if(stack)
        {
            this.stack = stack;
        }
        else
        {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;