import { Schema, model, type AggregatePaginateModel } from "mongoose";
import type { PostInterface } from "../types/posts.types";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

// Schema
const postSchema = new Schema<PostInterface>({
    // Reference & content
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, trim: true, required: true },

    // Media
    images: [{ 
        publicId: { type: String, trim: true },
        url: { type: String, trim: true }
    }],
    documents: [{ 
        publicId: { type: String, trim: true },
        url: { type: String, trim: true }
    }],

    // Edited flag
    isEdited: { type: Boolean, default: false },

    // Status
    status: { type: String, trim: true, enum: ["pending", "approved", "rejected"], default: "pending" }
}, { timestamps: true });

// Add pagination plugin
postSchema.plugin(aggregatePaginate);

// Model
const Post = model<PostInterface, AggregatePaginateModel<PostInterface>>("Post", postSchema);

export default Post;