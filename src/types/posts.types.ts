import type { Types } from "mongoose";

// Post interface
interface PostInterface {
    userId: Types.ObjectId;
    text: string;
    images: [{ publicId: string; url: string; }];
    documents: [{ publicId: string; url: string; }];
    status: "pending" | "approved" | "rejected";
};

export type { PostInterface };