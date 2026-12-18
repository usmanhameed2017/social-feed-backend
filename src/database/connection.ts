import mongoose from "mongoose";
import ApiError from "../utils/ApiError";

// Connect database
const connectDB = async () => {
    try
    {
        if(!process.env.MONGO_URL) throw new ApiError(500, "MONGO URL is missing");
        const response = await mongoose.connect(process.env.MONGO_URL);
        console.log(`Database connected with ${response.connection.host}`);
    }
    catch(error)
    {
        console.log("Failed to connect with database", error instanceof Error ? error.message : error);
        process.exit(1);
    }
};

export default connectDB;