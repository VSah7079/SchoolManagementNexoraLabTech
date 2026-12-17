import { Router } from "express";
import { upload } from "../middlewares/upload.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { storeUploadedFile } from "../services/storage.service.js";

const router = Router();
router.use(verifyJWT);

// Upload a single file (accepts field name 'file', 'image', or 'avatar')
router.post(
    "/",
    (req, res, next) => {
        upload.any()(req, res, (err) => {
            if (err) {
                return next(new ApiError(400, err.message || "File upload failed"));
            }
            next();
        });
    },
    asyncHandler(async (req, res) => {
        if (!req.files || req.files.length === 0) {
            throw new ApiError(400, "No file provided for upload");
        }

        const file = req.files[0];
        const remoteFile = await storeUploadedFile(file, req.user.schoolId);
        if (remoteFile) {
            return res.status(201).json(
                new ApiResponse(201, {
                    url: remoteFile.url,
                    fullUrl: remoteFile.url,
                    filename: remoteFile.key,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                }, "File uploaded successfully")
            );
        }

        const relativeUrl = `/uploads/${file.filename}`;
        const fullUrl = `${req.protocol}://${req.get("host")}${relativeUrl}`;

        res.status(201).json(
            new ApiResponse(
                201,
                {
                    url: relativeUrl,
                    fullUrl,
                    filename: file.filename,
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype
                },
                "File uploaded successfully"
            )
        );
    })
);

// Upload multiple files
router.post(
    "/multiple",
    upload.array("files", 10),
    asyncHandler(async (req, res) => {
        if (!req.files || req.files.length === 0) {
            throw new ApiError(400, "No files provided for upload");
        }

        const uploadedFiles = req.files.map((file) => ({
            url: `/uploads/${file.filename}`,
            fullUrl: `${req.protocol}://${req.get("host")}/uploads/${file.filename}`,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            mimetype: file.mimetype
        }));

        if (process.env.STORAGE_PROVIDER === "s3") {
            const remoteFiles = await Promise.all(req.files.map((file) =>
                storeUploadedFile(file, req.user.schoolId)
            ));

            return res.status(201).json(
                new ApiResponse(201, remoteFiles.map((remoteFile, index) => ({
                    url: remoteFile.url,
                    fullUrl: remoteFile.url,
                    filename: remoteFile.key,
                    originalName: req.files[index].originalname,
                    size: req.files[index].size,
                    mimetype: req.files[index].mimetype
                })), "Files uploaded successfully")
            );
        }

        res.status(201).json(
            new ApiResponse(201, uploadedFiles, `${uploadedFiles.length} files uploaded successfully`)
        );
    })
);

export default router;
