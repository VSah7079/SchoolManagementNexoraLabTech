import { Router } from "express";
import mongoose from "mongoose";
import { LibraryBook } from "../models/LibraryBook.js";
import { LibraryLoan } from "../models/LibraryLoan.js";
import { Student } from "../models/Student.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const staffRoles = ["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"];
router.use(verifyJWT);

const getSchoolId = (req) => {
    const schoolId = req.user.schoolId;
    if (!schoolId || !mongoose.isValidObjectId(schoolId)) {
        throw new ApiError(400, "A valid school tenant is required");
    }
    return schoolId;
};

const getStudent = async (req, schoolId) => {
    if (req.user.role !== "STUDENT") {
        throw new ApiError(403, "Only students can access their library loans");
    }
    const student = await Student.findOne({ userId: req.user._id, schoolId });
    if (!student) throw new ApiError(404, "Student profile not found for this user");
    return student;
};

router.get("/books", asyncHandler(async (req, res) => {
    const books = await LibraryBook.find({ schoolId: getSchoolId(req) }).sort({ title: 1 }).lean();
    res.status(200).json(new ApiResponse(200, books, "Library books retrieved successfully"));
}));

router.post("/books", checkRole(staffRoles), asyncHandler(async (req, res) => {
    const { title, author, isbn = "", category = "", copies, totalCopies } = req.body;
    const count = totalCopies === undefined ? copies : totalCopies;
    if (typeof title !== "string" || !title.trim() || typeof author !== "string" || !author.trim()) {
        throw new ApiError(400, "Book title and author are required");
    }
    if (!Number.isInteger(count) || count < 1) {
        throw new ApiError(400, "copies or totalCopies must be a positive whole number");
    }

    const book = await LibraryBook.create({
        schoolId: getSchoolId(req),
        title,
        author,
        isbn,
        category,
        totalCopies: count,
        availableCopies: count
    });
    res.status(201).json(new ApiResponse(201, book, "Library book created successfully"));
}));

router.get("/loans", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    let query = { schoolId };
    if (req.user.role === "STUDENT") {
        const student = await getStudent(req, schoolId);
        query.studentId = student._id;
    } else if (staffRoles.includes(req.user.role)) {
        if (req.query.studentId) {
            if (!mongoose.isValidObjectId(req.query.studentId)) throw new ApiError(400, "Invalid studentId");
            query.studentId = req.query.studentId;
        }
    } else {
        throw new ApiError(403, "You do not have access to library loans");
    }

    const loans = await LibraryLoan.find(query)
        .populate("bookId", "title author isbn category")
        .populate("studentId", "name admissionNumber className section")
        .sort({ createdAt: -1 })
        .lean();
    res.status(200).json(new ApiResponse(200, loans, "Library loans retrieved successfully"));
}));

router.post("/loans", checkRole(["STUDENT"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const student = await getStudent(req, schoolId);
    const { bookId } = req.body;
    if (!mongoose.isValidObjectId(bookId)) throw new ApiError(400, "A valid bookId is required");

    const book = await LibraryBook.findOne({ _id: bookId, schoolId });
    if (!book) throw new ApiError(404, "Library book not found");
    const existingLoan = await LibraryLoan.findOne({
        schoolId,
        studentId: student._id,
        bookId,
        status: { $in: ["REQUESTED", "ISSUED"] }
    });
    if (existingLoan) throw new ApiError(409, "An active loan request already exists for this book");

    const loan = await LibraryLoan.create({ schoolId, studentId: student._id, bookId });
    res.status(201).json(new ApiResponse(201, loan, "Library loan requested successfully"));
}));

router.patch("/loans/:id", checkRole(staffRoles), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { id } = req.params;
    const { status } = req.body;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid loan id");
    if (!["ISSUED", "RETURNED"].includes(status)) {
        throw new ApiError(400, "status must be ISSUED or RETURNED");
    }

    const expectedStatus = status === "ISSUED" ? "REQUESTED" : "ISSUED";
    const loan = await LibraryLoan.findOne({ _id: id, schoolId, status: expectedStatus });
    if (!loan) throw new ApiError(409, `Loan cannot transition to ${status}`);

    if (status === "ISSUED") {
        const inventoryUpdate = await LibraryBook.updateOne(
            { _id: loan.bookId, schoolId, availableCopies: { $gt: 0 } },
            { $inc: { availableCopies: -1 } }
        );
        if (inventoryUpdate.modifiedCount !== 1) {
            throw new ApiError(409, "No copies of this book are currently available");
        }
        const issuedAt = new Date();
        const updatedLoan = await LibraryLoan.findOneAndUpdate(
            { _id: id, schoolId, status: "REQUESTED" },
            { $set: { status: "ISSUED", issuedAt, dueAt: new Date(issuedAt.getTime() + 14 * 24 * 60 * 60 * 1000) } },
            { new: true }
        );
        if (!updatedLoan) {
            await LibraryBook.updateOne({ _id: loan.bookId, schoolId }, { $inc: { availableCopies: 1 } });
            throw new ApiError(409, "Loan status changed before it could be issued");
        }
        return res.status(200).json(new ApiResponse(200, updatedLoan, "Book issued successfully"));
    }

    const updatedLoan = await LibraryLoan.findOneAndUpdate(
        { _id: id, schoolId, status: "ISSUED" },
        { $set: { status: "RETURNED", returnedAt: new Date() } },
        { new: true }
    );
    if (!updatedLoan) throw new ApiError(409, "Loan status changed before it could be returned");

    const inventoryUpdate = await LibraryBook.updateOne(
        { _id: loan.bookId, schoolId, $expr: { $lt: ["$availableCopies", "$totalCopies"] } },
        { $inc: { availableCopies: 1 } }
    );
    if (inventoryUpdate.modifiedCount !== 1) {
        await LibraryLoan.updateOne(
            { _id: id, schoolId, status: "RETURNED" },
            { $set: { status: "ISSUED", returnedAt: null } }
        );
        throw new ApiError(409, "Book inventory could not be updated for this return");
    }
    res.status(200).json(new ApiResponse(200, updatedLoan, "Book returned successfully"));
}));

export default router;
