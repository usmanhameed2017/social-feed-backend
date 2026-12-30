import type { Types } from "mongoose";

// Post interface
interface PostInterface {
    userId: Types.ObjectId;
    text: string;
    images: Types.DocumentArray<{ publicId: string; url: string; }>;
    documents: Types.DocumentArray<{ publicId: string; url: string; }>;
    isEdited: Boolean;
    status: "pending" | "approved" | "rejected";
};

export type { PostInterface };