import { Schema, model, type AggregatePaginateModel } from "mongoose";
import type { LikesInterface } from "../types/likes.types";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

// Schema
const likeSchema = new Schema<LikesInterface>({
    // References
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true }
}, { timestamps: true });

// Add pagination plugin
likeSchema.plugin(aggregatePaginate);

// Add compound index
likeSchema.index({ userId: 1, postId: 1 }, { unique: true });
likeSchema.index({ postId: 1 });

// Model
const Like = model<LikesInterface, AggregatePaginateModel<LikesInterface>>("Like", likeSchema);

export default Like;