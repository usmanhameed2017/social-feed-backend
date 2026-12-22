import type { ObjectId } from "mongoose";

// Post interface
interface PostInterface {
    readonly userId: ObjectId;
    text: string;
    images: [{ publicId: string; url: string; }];
    files: [{ publicId: string; url: string; }];
    status: "pending" | "approved" | "rejected";
};

export type { PostInterface };