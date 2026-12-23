import { Router } from "express";
import { authentication } from "../middlewares/auth.middleware";
import upload from "../middlewares/multer.middleware";
import { createPost } from "../controllers/posts.controller";

// Router instance
const postRouter = Router();

// Add middleware
postRouter.use(authentication);

// Create post
postRouter.route("/").post(upload.fields([{ name: "images", maxCount: 3 }, { name: "documents", maxCount: 3 }]), createPost);

export default postRouter;