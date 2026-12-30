import { isValidObjectId, type Types } from "mongoose";
import Post from "../models/posts.model";
import type { MediaFile } from "../types/common.types";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { uploadToCloudinary, deleteFromCloudinary, deleteMultipleFromCloudinary } from "../utils/cloudinary";
import { toObjectId } from "../utils/createObjectId";
import validatePayload from "../utils/validatePayload";
import { createPostValidator } from "../validators/post.validator";
import Like from "../models/likes.model";
import { addCommentValidator } from "../validators/comments.validator";
import Comment from "../models/comments.model";

// Create post
const createPost = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;
    let images: MediaFile[] = [];
    let documents: MediaFile[] = [];

    // Get files
    const files = request.files as { [fieldname: string]: Express.Multer.File[] };
    const imageBuffers = files.images?.length && files.images.map(image => image.buffer);
    const documentBuffers = files.documents?.length && files.documents.map(document => document.buffer);

    // Sanitize payload
    const { text } = validatePayload(createPostValidator, request.body);
    
    // Upload images
    if(imageBuffers && imageBuffers.length)
    {
        const uploadResults = await Promise.all(imageBuffers.map(buffer => uploadToCloudinary(buffer)));
        images = uploadResults.map(result => ({ url: result.secure_url, publicId: result.public_id }))
    }

    // Upload documents
    if(documentBuffers && documentBuffers.length)
    {
        const uploadResults = await Promise.all(documentBuffers.map(buffer => uploadToCloudinary(buffer)));
        documents = uploadResults.map(result => ({ url: result.secure_url, publicId: result.public_id }))
    }
    
    // Save in db
    const posts = await Post.create({ userId, text, ...(images.length && { images }), ...(documents.length && { documents }) });
    if(!posts) throw new ApiError(500, "Failed to create post");

    // Response
    return response.status(201).json(new ApiResponse(201, posts, "Post has been created"));
});

// Fetch posts
const fetchPosts = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;
    const { page = 1, limit = 10 } = request.query;

    // Fetch
    const posts = await Post.aggregatePaginate([
        // Match
        { $match: { status: "approved" } },

        // Lookup user
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "author",
                pipeline: [{ $project: { fullName: 1 } }]
            }
        },
        { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },

        // Lookup likes
        {
            $lookup: { 
                from: "likes", 
                localField: "_id", 
                foreignField: "postId", 
                as: "likes"
            }
        },

        // Add fields
        {
            $addFields: {
                hasLiked: { $in: [toObjectId(userId), "$likes.userId"] },
                likes: { $size: "$likes" }
            }
        },

        // Sort
        { $sort: { createdAt: -1 } },

        // Projection
        {
            $project: {
                author: 1,
                text: 1,
                isEdited: 1,
                images: 1,
                documents: 1,
                hasLiked: 1,
                likes: 1
            }
        }
    ], { page: Number(page), limit: Number(limit) });

    // Response
    return response.status(200).json(new ApiResponse(200, posts, "Posts have been fetched"));
});

// View post
const viewPost = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Fetch
    const post = await Post.aggregate([
        // Match
        { $match: { _id: toObjectId(String(postId)) } },

        // Lookup user
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "author",
                pipeline: [{ $project: { fullName: 1 } }]
            }
        },
        { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },

        // Lookup likes
        {
            $lookup: { 
                from: "likes", 
                localField: "_id", 
                foreignField: "postId", 
                as: "likes"
            }
        },

        // Add fields
        {
            $addFields: {
                hasLiked: { $in: [toObjectId(userId), "$likes.userId"] },
                likes: { $size: "$likes" }
            }
        },

        // Sort
        { $sort: { createdAt: -1 } },

        // Projection
        {
            $project: {
                author: 1,
                text: 1,
                isEdited: 1,
                images: 1,
                documents: 1,
                hasLiked: 1,
                likes: 1
            }
        }
    ]);

    // Response
    return response.status(200).json(new ApiResponse(200, post, "Post has been fetched"));    
});

// Update post
const updatePost = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Sanitize payload
    const { text } = validatePayload(createPostValidator, request.body);

    // Find & validate post
    const post = await Post.findById(postId).select("userId text");
    if(!post) throw new ApiError(404, "Post not found");
    if(String(post.userId) !== String(userId)) throw new ApiError(403, "You're not authorized to update this post");

    // Save
    post.text = text;
    post.isEdited = true;
    await post.save();

    // Response
    return response.status(200).json(new ApiResponse(200, { _id: postId, text, updatedAt: new Date() }, "Post has been updated"));
});

// Delete post
const deletePost = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Find & validate post
    const post = await Post.findById(postId).select("userId text images documents");
    if(!post) throw new ApiError(404, "Post not found");
    if(String(post.userId) !== String(userId)) throw new ApiError(403, "You're not authorized to delete this post");

    // Get public IDs
    const publicIds = [...post.images.map(image => image.publicId), ...post.documents.map(document => document.publicId)];
    await deleteMultipleFromCloudinary(publicIds, "image");

    // Delete from DB
    await Post.findByIdAndDelete(postId);

    // Response
    return response.status(200).json(new ApiResponse(200, { _id: postId, text: post.text }, "Post has been deleted"));
});

// Delete image
const deleteImage = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize IDs
    const { postId, imageId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");
    if(!isValidObjectId(imageId)) throw new ApiError(400, "Invalid Image ID");

    // Find & validate post
    const post = await Post.findById(postId).select("userId images");
    if(!post) throw new ApiError(404, "Post not found");
    if(String(post.userId) !== String(userId)) throw new ApiError(403, "You're not authorized to delete this image");

    // Find image
    const image = post.images.id(String(imageId));
    if(!image) throw new ApiError(404, "Image not found");

    // Delete from cloudinary
    await deleteFromCloudinary(image.publicId, "image");

    // Delete from DB
    post.images.pull({ _id: imageId });
    await post.save();

    // Response
    return response.status(200).json(new ApiResponse(200, image, "Image has been deleted"));
});

// Delete document
const deleteDocument = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize IDs
    const { postId, documentId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");
    if(!isValidObjectId(documentId)) throw new ApiError(400, "Invalid Document ID");

    // Find & validate post
    const post = await Post.findById(postId).select("userId documents");
    if(!post) throw new ApiError(404, "Post not found");
    if(String(post.userId) !== String(userId)) throw new ApiError(403, "You're not authorized to delete this document");

    // Find document
    const document = post.documents.id(String(documentId));
    if(!document) throw new ApiError(404, "Document not found");

    // Delete from cloudinary
    await deleteFromCloudinary(document.publicId, "image");

    // Delete from DB
    post.documents.pull({ _id: documentId });
    await post.save();

    // Response
    return response.status(200).json(new ApiResponse(200, document, "Document has been deleted"));
});

// Unlike post
const unlikePost = asyncHandler(async (request, response, next) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Find like & likes count
    const [like, likesCount] = await Promise.all([
        Like.findOne({ userId, postId: String(postId) }),
        Like.countDocuments({ postId: String(postId) })
    ]);
    if(!like)
    {
        // Pass to like controller
        request.body = { userId, postId, likesCount };
        return next();
    }

    // Delete from DB
    await Like.findOneAndDelete({ userId, postId: String(postId) });

    // Response
    return response.status(200).json(new ApiResponse(200, { likesCount: likesCount - 1 }, "Post has been unliked"));
});

// Like post
const likePost = asyncHandler(async (request, response) => {
    // Get metadata
    const { userId, postId, likesCount } = request.body as { userId: string; postId: string; likesCount: number; };

    // Save in DB
    const like = await Like.create({ userId, postId });
    if(!like) throw new ApiError(500, "Failed to like a post. Please try again later.");

    // Response
    return response.status(200).json(new ApiResponse(200, { likesCount: likesCount + 1 }, "Post has been liked"));
});

// Fetch likes
const fetchLikes = asyncHandler(async (request, response) => {
    const { page = 1, limit = 10 } = request.query;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Fetch
    const likes = await Like.aggregatePaginate([
        // Match
        { $match: { postId: toObjectId(String(postId)) } },

        // Lookup users
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "user",
                pipeline: [{ $project: { fullName: 1 } }]
            }
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },

        // Sort
        { $sort: { createdAt: -1 } },

        // Projection
        { $project: { _id: 0, userId: "$user._id", fullName: "$user.fullName" } }
    ], { page: Number(page), limit: Number(limit) });

    // Response
    return response.status(200).json(new ApiResponse(200, likes, "Post likes have been fetched"));    
});

// Add comment
const addComment = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Sanitize payload
    const { content } = validatePayload(addCommentValidator, request.body);

    // Find post
    const post = await Post.findById(postId).select("_id").lean();
    if(!post) throw new ApiError(404, "Post not found");

    // Save in DB
    const comment = await Comment.create({ userId, postId: String(postId), content });
    if(!comment) throw new ApiError(500, "Failed to add comment. Please try again later.");

    // Response
    return response.status(201).json(new ApiResponse(201, { _id: comment._id, comment: content }, "Comment has been added"));
});

// Fetch comments
const fetchComments = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;
    const { page = 1, limit = 10 } = request.query;

    // Sanitize ID
    const { postId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");

    // Fetch
    const comments = await Comment.aggregatePaginate([
        // Match
        { $match: { userId: toObjectId(userId), postId: toObjectId(String(postId)) } },

        // Lookup user
        {
            $lookup: {
                from: "users",
                localField: "userId",
                "foreignField": "_id",
                as: "user",
                pipeline: [{ $project: { fullName: 1 } }]
            }
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },

        // Sort
        { $sort: { createdAt: -1 } },

        // Projection
        {
            $project: {
                user: 1,
                content: 1,
                createdAt: 1,
                isEdited: 1
            }
        }
    ], { page: Number(page), limit: Number(limit) });

    // Response
    return response.status(200).json(new ApiResponse(200, comments, "Comments have been fetched"));
});

// Update comment
const updateComment = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId, commentId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");
    if(!isValidObjectId(commentId)) throw new ApiError(400, "Invalid Comment ID");

    // Sanitize payload
    const { content } = validatePayload(addCommentValidator, request.body);

    // Find & validate comment
    const comment = await Comment.findOne({ _id: commentId, postId: String(postId) }).select("userId content isEdited");
    if(!comment) throw new ApiError(404, "Comment not found");

    // Authorize action
    if(userId !== String(comment.userId)) throw new ApiError(403, "You're not authorized to update this comment");
    if(comment.content === content) return response.status(200).json(new ApiResponse(200, { _id: commentId, comment: content }, "No changes were made"));

    // Save in DB
    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    // Response
    return response.status(200).json(new ApiResponse(200, { _id: commentId, comment: content }, "Comment has been updated"));
});

// Delete comment
const deleteComment = asyncHandler(async (request, response) => {
    const { _id: userId } = request.auth.user!;

    // Sanitize ID
    const { postId, commentId } = request.params;
    if(!isValidObjectId(postId)) throw new ApiError(400, "Invalid Post ID");
    if(!isValidObjectId(commentId)) throw new ApiError(400, "Invalid Comment ID");

    // Find & validate comment
    const comment = await Comment.findOne({ _id: commentId, postId: String(postId) }).select("userId content")
    .populate<{ postId: { userId: Types.ObjectId; } }>({ path: "postId", select: "userId" });
    if(!comment) throw new ApiError(404, "Comment not found");

    // Get Author IDs & authorize action
    const postAuthorId = String(comment.postId.userId);
    const commentAuthorId = String(comment.userId);
    const isAuthorized = (userId === postAuthorId) || (userId === commentAuthorId);
    if(!isAuthorized) throw new ApiError(403, "You're not authorized to delete this comment");

    // Delete from DB
    const deleteResult = await comment.deleteOne();
    if(deleteResult.deletedCount !== 1) throw new ApiError(500, "Failed to delete comment");

    // Response
    return response.status(200).json(new ApiResponse(200, { _id: commentId, comment: comment.content }, "Comment has been deleted"));
});

export { createPost, fetchPosts, viewPost, updatePost, deletePost, deleteImage, deleteDocument, 
unlikePost, likePost, fetchLikes, addComment, fetchComments, updateComment, deleteComment };