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
        folder: "nano_banana_generations", 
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

export { uploadToCloudinary };