import mongoose from "mongoose";

const libraryLoanSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "LibraryBook", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    status: { type: String, enum: ["REQUESTED", "ISSUED", "RETURNED"], default: "REQUESTED" },
    requestedAt: { type: Date, default: Date.now },
    issuedAt: { type: Date, default: null },
    dueAt: { type: Date, default: null },
    returnedAt: { type: Date, default: null }
}, { timestamps: true });

libraryLoanSchema.index({ schoolId: 1, studentId: 1, status: 1 });
libraryLoanSchema.index({ schoolId: 1, bookId: 1, status: 1 });

export const LibraryLoan = mongoose.model("LibraryLoan", libraryLoanSchema);
