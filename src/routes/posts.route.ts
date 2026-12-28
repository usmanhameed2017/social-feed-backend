import { Router } from "express";
import { authentication } from "../middlewares/auth.middleware";
import upload from "../middlewares/multer.middleware";
import { createPost, fetchPosts, viewPost, updatePost, deletePost } from "../controllers/posts.controller";

// Router instance
const postRouter = Router();

// Add middleware
postRouter.use(authentication);

// Create, Fetch post
postRouter.route("/")
.post(upload.fields([{ name: "images", maxCount: 3 }, { name: "documents", maxCount: 3 }]), createPost)
.get(fetchPosts);

// View, Update, Delete post
postRouter.route("/:postId")
.get(viewPost)
.patch(updatePost)
.delete(deletePost);

export default postRouter;