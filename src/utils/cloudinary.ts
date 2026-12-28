import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse, 
type ConfigOptions, type UploadStream } from "cloudinary";

// Cloudinary configuration options
const cloudinaryConfigOptions: ConfigOptions = {
    cloud_name: String(process.env.CLOUDINARY_CLOUD_NAME),
    api_key: String(process.env.CLOUDINARY_API_KEY),
    api_secret: String(process.env.CLOUDINARY_API_SECRET)
};

// Initialize
cloudinary.config(cloudinaryConfigOptions);

// Upload to cloudinary
const uploadToCloudinary = async (imageBuffer: Buffer) => {   
    // Parameters for upload options
    const paramters: UploadApiOptions = {
        folder: "social-feed/posts", 
        resource_type: "image"
    };

    // Upload promise
    const uploadResult: UploadApiResponse = await new Promise((resolve, reject) => {
        const uploadStream: UploadStream = cloudinary.uploader.upload_stream(paramters, (error, result) => {
            if(error || !result) return reject(error);
            return resolve(result);
        });
        uploadStream.end(imageBuffer);
    });
    if(!uploadResult) throw new Error("Failed to upload file to cloudinary");
    return uploadResult;
};

// Delete from cloudinary
const deleteFromCloudinary = async (publicId: string, resource_type: "image" | "raw" | "video") => {
    // Delete promise
    const deleteResult = await cloudinary.uploader.destroy(publicId, { resource_type });

    // Validate
    if(deleteResult.result !== "ok") throw new Error("Failed to delete file from cloudinary");
    return deleteResult;
};

// Delete multiple files from cloudinary
const deleteMultipleFromCloudinary = async (publicIds: string[], resource_type: "image" | "raw" | "video") => {
    // Delete files
    const deleteResult = await cloudinary.api.delete_resources(publicIds, { resource_type });

    // Validate
    if(deleteResult.partial || Object.values(deleteResult.deleted).some(result => result !== "deleted")) 
    {
        throw new Error("Failed to delete some files from cloudinary");
    }
    return deleteResult;
};

export { uploadToCloudinary, deleteFromCloudinary, deleteMultipleFromCloudinary };