import { Router } from "express";
import { authentication } from "../middlewares/auth.middleware";
import upload from "../middlewares/multer.middleware";
import { createPost, fetchPosts, viewPost } from "../controllers/posts.controller";

// Router instance
const postRouter = Router();

// Add middleware
postRouter.use(authentication);

// Create post / Fetch posts
postRouter.route("/")
.post(upload.fields([{ name: "images", maxCount: 3 }, { name: "documents", maxCount: 3 }]), createPost)
.get(fetchPosts);

// View post
postRouter.route("/:postId")
.get(viewPost);

export default postRouter;