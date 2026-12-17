import { Router } from "express";
import { Parent } from "../models/Parent.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.use(verifyJWT);

// Get logged-in parent profile
router.get("/profile/me", asyncHandler(async (req, res) => {
    const parent = await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId }).populate("children");
    if (!parent) {
        throw new ApiError(404, "Parent profile not found for this user");
    }
    res.status(200).json(new ApiResponse(200, parent, "Parent profile retrieved successfully"));
}));

// Get all parents populated with children details
router.get("/", asyncHandler(async (req, res) => {
    const { search } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (search) {
        query.name = { $regex: search, $options: "i" };
    }

    const parents = await Parent.find(query).populate("children", "name admissionNumber className section");
    res.status(200).json(new ApiResponse(200, parents, "Parents list retrieved successfully"));
}));

// Create a parent profile
router.post("/", asyncHandler(async (req, res) => {
    const { name, phone, email, occupation, children } = req.body;

    if (!name || !phone) {
        throw new ApiError(400, "Parent name and contact phone number are required");
    }

    const parent = await Parent.create({
        schoolId: req.user.schoolId,
        name,
        phone,
        email,
        occupation,
        children: children || []
    });

    res.status(201).json(new ApiResponse(201, parent, "Parent profile registered successfully"));
}));

// Edit parent details
router.patch("/:parentId", asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const { name, phone, email, occupation, children } = req.body;

    const update = {};
    if (name) update.name = name;
    if (phone) update.phone = phone;
    if (email) update.email = email;
    if (occupation) update.occupation = occupation;
    if (children) update.children = children;

    const parent = await Parent.findOneAndUpdate(
        { _id: parentId, schoolId: req.user.schoolId },
        update,
        { new: true }
    );

    if (!parent) throw new ApiError(404, "Parent profile not found");

    res.status(200).json(new ApiResponse(200, parent, "Parent profile updated successfully"));
}));

// Link child to parent
router.post("/:parentId/children", asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const { studentId } = req.body;

    if (!studentId) throw new ApiError(400, "Student ID is required to link child");

    const parent = await Parent.findOne({ _id: parentId, schoolId: req.user.schoolId });
    if (!parent) throw new ApiError(404, "Parent profile not found");

    if (!parent.children.includes(studentId)) {
        parent.children.push(studentId);
        await parent.save();
    }

    res.status(200).json(new ApiResponse(200, parent, "Child linked to parent profile successfully"));
}));

export default router;
