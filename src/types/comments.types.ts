import type { Types } from "mongoose";

// Comments interface
interface CommentsInterface {
    userId: Types.ObjectId;
    postId: Types.ObjectId;
    content: string;
    isEdited: boolean;
};

export type { CommentsInterface };