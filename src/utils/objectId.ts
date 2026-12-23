import { Types, isValidObjectId } from "mongoose";

// Convert to Mongodb ID
const toObjectId = (id: string): Types.ObjectId => {
    return new Types.ObjectId(id);
};

// Validate object ID
const validateObjectId = (id: string) => {
    if(!id || !isValidObjectId(id) || typeof id === "object") return null;
    return toObjectId(id);
};

export { toObjectId, validateObjectId };