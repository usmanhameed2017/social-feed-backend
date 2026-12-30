import { Schema, model, type AggregatePaginateModel } from "mongoose";
import type { CommentsInterface } from "../types/comments.types";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

// Schema
const commentSchema = new Schema<CommentsInterface>({
    // References
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },

    // Content metadata
    content: { type: String, trim: true, required: true },
    isEdited: { type: Boolean, default: false }
}, { timestamps: true });

// Add pagination plugin
commentSchema.plugin(aggregatePaginate);

// Add compound index
commentSchema.index({ userId: 1, postId: 1 }, { unique: true });
commentSchema.index({ postId: 1 });

// Model
const Comment = model<CommentsInterface, AggregatePaginateModel<CommentsInterface>>("Comment", commentSchema);

export default Comment;