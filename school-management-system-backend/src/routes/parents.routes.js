import { Router } from "express";
import { Parent } from "../models/Parent.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { provisionOrResetPortalUser, dispatchPortalCredentials } from "../utils/credentialHelpers.js";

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
    if (!req.user.schoolId) {
        throw new ApiError(400, "School context is required");
    }

    const { search, status } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (status && ["ACTIVE", "INACTIVE"].includes(String(status).toUpperCase())) {
        query.status = String(status).toUpperCase();
    }

    if (search) {
        query.$or = [
            { name: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { occupation: { $regex: search, $options: "i" } }
        ];
    }

    const parents = await Parent.find(query)
        .sort({ createdAt: -1 })
        .populate("userId", "email status")
        .populate("children", "name admissionNumber className section");
    res.status(200).json(new ApiResponse(200, parents, "Parents list retrieved successfully"));
}));

// Create a parent profile
router.post("/", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    if (!req.user.schoolId) {
        throw new ApiError(400, "School context is required");
    }

    const { name, phone, email, occupation, children, status } = req.body;

    if (!name || !phone) {
        throw new ApiError(400, "Parent name and contact phone number are required");
    }

    const parent = await Parent.create({
        schoolId: req.user.schoolId,
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : "",
        occupation: occupation ? String(occupation).trim() : "",
        children: Array.isArray(children) ? children : [],
        status: status && ["ACTIVE", "INACTIVE"].includes(String(status).toUpperCase())
            ? String(status).toUpperCase()
            : "ACTIVE"
    });

    const populated = await parent.populate("children", "name admissionNumber className section");
    res.status(201).json(new ApiResponse(201, populated, "Parent profile registered successfully"));
}));

// Edit parent details
router.patch("/:parentId", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const { name, phone, email, occupation, children, status } = req.body;

    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (phone !== undefined) update.phone = String(phone).trim();
    if (email !== undefined) update.email = String(email).trim();
    if (occupation !== undefined) update.occupation = String(occupation).trim();
    if (Array.isArray(children)) update.children = children;
    if (status && ["ACTIVE", "INACTIVE"].includes(String(status).toUpperCase())) {
        update.status = String(status).toUpperCase();
    }

    const parent = await Parent.findOneAndUpdate(
        { _id: parentId, schoolId: req.user.schoolId },
        update,
        { new: true }
    ).populate("children", "name admissionNumber className section");

    if (!parent) throw new ApiError(404, "Parent profile not found");

    res.status(200).json(new ApiResponse(200, parent, "Parent profile updated successfully"));
}));

// Delete a parent profile
router.delete("/:parentId", checkRole(["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const deleted = await Parent.findOneAndDelete({ _id: parentId, schoolId: req.user.schoolId });
    if (!deleted) {
        throw new ApiError(404, "Parent profile not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Parent profile deleted permanently"));
}));

// Link child to parent
router.post("/:parentId/children", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const { studentId } = req.body;

    if (!studentId) throw new ApiError(400, "Student ID is required to link child");

    const parent = await Parent.findOne({ _id: parentId, schoolId: req.user.schoolId });
    if (!parent) throw new ApiError(404, "Parent profile not found");

    if (!parent.children.some((id) => String(id) === String(studentId))) {
        parent.children.push(studentId);
        await parent.save();
    }

    const populated = await parent.populate("children", "name admissionNumber className section");
    res.status(200).json(new ApiResponse(200, populated, "Child linked to parent profile successfully"));
}));

// Generate or Reset Parent Login ID & Password and send to their email
router.post("/:parentId/generate-credentials", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { parentId } = req.params;
    const { loginEmail, customPassword, sendEmail = true } = req.body || {};

    const parent = await Parent.findOne({ _id: parentId, schoolId: req.user.schoolId });
    if (!parent) throw new ApiError(404, "Parent profile not found");

    const targetEmail = (loginEmail || parent.email || "").trim().toLowerCase();
    const { user, loginEmail: resolvedEmail, plainPassword } = await provisionOrResetPortalUser({
        schoolId: req.user.schoolId,
        existingUserId: parent.userId,
        name: parent.name,
        email: targetEmail,
        phone: parent.phone,
        role: "PARENT",
        customPassword,
        prefix: "Prt"
    });

    parent.userId = user._id;
    parent.email = resolvedEmail;
    await parent.save();

    const populated = await Parent.findById(parent._id)
        .populate("userId", "email status")
        .populate("children", "name admissionNumber className section");

    const wardsList = (populated?.children || [])
        .map((c) => `${c.name} (${c.className}-${c.section})`)
        .join(", ");

    const delivery = await dispatchPortalCredentials({
        schoolId: req.user.schoolId,
        email: resolvedEmail,
        recipientName: parent.name,
        roleLabel: "Parent",
        plainPassword,
        sendEmail,
        extraDetails: [
            wardsList ? `Linked Student(s): ${wardsList}` : ""
        ]
    });

    res.status(200).json(new ApiResponse(200, {
        parent: populated,
        ...delivery
    }, delivery.emailSent
        ? `Parent credentials generated and emailed to ${resolvedEmail}`
        : "Parent credentials generated successfully"));
}));

export default router;
