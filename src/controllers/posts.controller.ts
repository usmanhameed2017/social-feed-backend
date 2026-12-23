import Post from "../models/posts.model";
import type { MediaFile } from "../types/common.types";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { uploadToCloudinary } from "../utils/cloudinary";
import validatePayload from "../utils/validatePayload";
import { createPostValidator } from "../validators/post.validator";

// Create post
const createPost = asyncHandler(async (request, response) => {
    const userId = request.auth.user?._id!;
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

export { createPost };