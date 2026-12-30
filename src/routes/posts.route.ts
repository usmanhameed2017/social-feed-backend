import { Router } from "express";
import { authentication } from "../middlewares/auth.middleware";
import upload from "../middlewares/multer.middleware";
import { createPost, fetchPosts, viewPost, updatePost, deletePost, deleteImage, deleteDocument, 
unlikePost, likePost, fetchLikes, addComment, fetchComments, updateComment, deleteComment } from "../controllers/posts.controller";
import { expressRateLimit } from "../middlewares/rateLimit.middleware";

// Router instance
const postRouter = Router();

// Add middleware
postRouter.use(authentication);

// Create, Fetch post
postRouter.route("/")
.post(expressRateLimit(1, 10), upload.fields([{ name: "images", maxCount: 3 }, { name: "documents", maxCount: 3 }]), createPost)
.get(fetchPosts);

// View, Update, Delete post
postRouter.route("/:postId")
.get(viewPost)
.patch(expressRateLimit(1, 10), updatePost)
.delete(deletePost);

// Delete image
postRouter.route("/:postId/image/:imageId").delete(deleteImage);

// Delete document
postRouter.route("/:postId/document/:documentId").delete(deleteDocument);

// Like or unlike post, Fetch likes for a post
postRouter.route("/:postId/like")
.post(expressRateLimit(1, 10), unlikePost, likePost)
.get(fetchLikes);

// Add comment, Fetch comments
postRouter.route("/:postId/comments")
.post(expressRateLimit(1, 10), addComment)
.get(fetchComments);

// Update comment, Delete comment
postRouter.route("/:postId/comments/:commentId")
.put(expressRateLimit(1, 10), updateComment)
.delete(deleteComment);

export default postRouter;