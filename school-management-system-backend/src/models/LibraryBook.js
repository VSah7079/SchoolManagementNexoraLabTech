import mongoose from "mongoose";

const libraryBookSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    totalCopies: { type: Number, required: true, min: 1 },
    availableCopies: { type: Number, required: true, min: 0 }
}, { timestamps: true });

libraryBookSchema.index({ schoolId: 1, title: 1 });
libraryBookSchema.index({ schoolId: 1, isbn: 1 });

export const LibraryBook = mongoose.model("LibraryBook", libraryBookSchema);
