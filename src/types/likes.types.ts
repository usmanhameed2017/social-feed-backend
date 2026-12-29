import type { Types } from "mongoose";

// Likes interface
interface LikesInterface {
    userId: Types.ObjectId;
    postId: Types.ObjectId;
};

export type { LikesInterface };