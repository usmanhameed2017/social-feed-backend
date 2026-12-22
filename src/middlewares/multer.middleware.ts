import multer, { type Multer } from "multer";
import ApiError from "../utils/ApiError";

// Allowed mime types
const allowedTypes = ["image/png", "image/jpg", "image/jpeg"];

// Configure multer
const upload: Multer = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (request, file, callback) => {
        if(!allowedTypes.includes(file.mimetype)) throw new ApiError(403, "Invalid file type");
        callback(null, true);
    }
});

export default upload;