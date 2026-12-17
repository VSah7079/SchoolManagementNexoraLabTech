import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import crypto from "crypto";
import path from "path";
import ApiError from "../utils/ApiError.js";

const isS3Enabled = () => process.env.STORAGE_PROVIDER === "s3";

const getS3Client = () => {
    if (!process.env.AWS_S3_BUCKET || !process.env.AWS_REGION) {
        throw new ApiError(503, "S3 storage is not configured");
    }

    return new S3Client({ region: process.env.AWS_REGION });
};

export const storeUploadedFile = async (file, tenantId) => {
    if (!isS3Enabled()) {
        return null;
    }

    const extension = path.extname(file.originalname).toLowerCase();
    const key = `${tenantId || "unassigned"}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}${extension}`;

    await getS3Client().send(new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ServerSideEncryption: "AES256"
    }));

    const baseUrl = process.env.AWS_S3_PUBLIC_BASE_URL
        || `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`;

    return {
        key,
        url: `${baseUrl.replace(/\/$/, "")}/${key}`
    };
};
