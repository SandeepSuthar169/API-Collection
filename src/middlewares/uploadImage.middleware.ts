// middlewares/upload.middleware.ts
import multer from "multer";
import { AppError } from "@/utiles/error.utiles";
import type { UploadApiResponse } from "cloudinary";
import cloudinary from "@/config/cloudinary";

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new AppError("Only image files are allowed", 400));
    }
    cb(null, true);
  },
}).single("image"); // form-data field name must be "image"


export function uploadedImage(buffer: Buffer, folder: string): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary returned no result"));
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}