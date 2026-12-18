import { Types } from "mongoose";

// Convert to Mongodb ID
const toObjectId = (id: string): Types.ObjectId => {
    return new Types.ObjectId(id);
};

export default toObjectId;