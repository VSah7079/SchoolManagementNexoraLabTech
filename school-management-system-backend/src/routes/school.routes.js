import { Router } from "express";
import { School } from "../models/School.js";
import { Class } from "../models/Class.js";
import { Subject } from "../models/Subject.js";
import { Section } from "../models/Section.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { Student } from "../models/Student.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isSmtpConfigured } from "../services/email.service.js";

const router = Router();
router.use(verifyJWT);

// Helper to get schoolId from user or context
const getSchoolId = (req) => {
    return req.user.schoolId || req.headers["x-school-id"];
};

// ============================================================================
// 1. SCHOOL PROFILE & BRANDING MANAGEMENT
// ============================================================================

// Get current school profile
router.get("/profile", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    if (!schoolId) {
        throw new ApiError(400, "No school tenant associated with this session");
    }

    const school = await School.findById(schoolId).lean();
    if (!school) {
        throw new ApiError(404, "School organization not found");
    }

    const logoUrl = school.logo || school.settings?.logoUrl || "";
    const tagline = school.tagline || school.settings?.tagline || "";

    res.status(200).json(new ApiResponse(200, {
        ...school,
        logo: logoUrl,
        tagline,
        settings: {
            ...(school.settings || {}),
            themeColor: school.settings?.themeColor || "#3b82f6",
            logoUrl,
            customName: school.settings?.customName || school.name,
            tagline
        }
    }, "School profile retrieved successfully"));
}));

// Update school profile & branding (Director / Principal / Super Admin impersonation)
router.put("/profile", checkRole(["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    if (!schoolId) {
        throw new ApiError(400, "No school tenant associated with this session");
    }

    const school = await School.findById(schoolId);
    if (!school) {
        throw new ApiError(404, "School organization not found");
    }

    const {
        name,
        email,
        phone,
        address,
        city,
        state,
        pinCode,
        country,
        website,
        affiliationBoard,
        affiliationNo,
        accreditation,
        establishedYear,
        principalName,
        directorName,
        principalSignatureUrl,
        directorSignatureUrl,
        logo,
        tagline,
        description,
        settings
    } = req.body;

    if (typeof name === "string" && name.trim()) {
        school.name = name.trim();
        school.settings.customName = name.trim();
    }
    if (typeof email === "string" && email.trim()) school.email = email.trim();
    if (typeof phone === "string" && phone.trim()) school.phone = phone.trim();
    if (typeof address === "string" && address.trim()) school.address = address.trim();
    if (city !== undefined) school.city = String(city).trim();
    if (state !== undefined) school.state = String(state).trim();
    if (pinCode !== undefined) school.pinCode = String(pinCode).trim();
    if (country !== undefined) school.country = String(country).trim();
    if (website !== undefined) school.website = String(website).trim();
    if (affiliationBoard !== undefined) school.affiliationBoard = String(affiliationBoard).trim();
    if (affiliationNo !== undefined) school.affiliationNo = String(affiliationNo).trim();
    if (accreditation !== undefined) school.accreditation = String(accreditation).trim();
    if (establishedYear !== undefined && establishedYear !== "" && establishedYear !== null) {
        const parsedYear = Number(establishedYear);
        if (Number.isFinite(parsedYear) && parsedYear > 1800) {
            school.establishedYear = parsedYear;
        }
    }
    if (principalName !== undefined) school.principalName = String(principalName).trim();
    if (directorName !== undefined) school.directorName = String(directorName).trim();
    if (principalSignatureUrl !== undefined) school.principalSignatureUrl = String(principalSignatureUrl);
    if (directorSignatureUrl !== undefined) school.directorSignatureUrl = String(directorSignatureUrl);
    if (logo !== undefined) {
        school.logo = String(logo);
        school.settings.logoUrl = String(logo);
    }
    if (tagline !== undefined) {
        school.tagline = String(tagline).trim();
        school.settings.tagline = String(tagline).trim();
    }
    if (description !== undefined) school.description = String(description);

    if (settings && typeof settings === "object") {
        const existingSettings = school.settings?.toObject ? school.settings.toObject() : (school.settings || {});
        const nextSettings = {
            ...existingSettings,
            ...settings
        };
        if (typeof settings.logoUrl === "string" && logo === undefined) {
            school.logo = settings.logoUrl;
        }
        if (typeof settings.tagline === "string" && tagline === undefined) {
            school.tagline = settings.tagline.trim();
        }
        if (typeof settings.customName === "string" && settings.customName.trim() && !name) {
            school.name = settings.customName.trim();
        }
        school.settings = nextSettings;
    }

    await school.save();

    const updatedLogo = school.logo || school.settings?.logoUrl || "";
    const updatedTagline = school.tagline || school.settings?.tagline || "";

    res.status(200).json(new ApiResponse(200, {
        ...school.toObject(),
        logo: updatedLogo,
        tagline: updatedTagline
    }, "School profile and branding updated successfully"));
}));

// ============================================================================
// 2. CLASSES & SECTIONS MANAGEMENT
// ============================================================================

// Get all classes for this school
router.get("/classes", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    if (!schoolId) {
        return res.status(200).json(new ApiResponse(200, [], "No school context"));
    }

    let classes = await Class.find({ schoolId }).sort({ displayOrder: 1 }).lean();

    // If no classes exist yet, auto-seed standard classes
    if (classes.length === 0) {
        const defaultClasses = [
            { name: "Nursery", code: "NUR", wing: "Pre-Primary", sections: ["A", "B"], displayOrder: 1 },
            { name: "LKG", code: "LKG", wing: "Pre-Primary", sections: ["A", "B"], displayOrder: 2 },
            { name: "UKG", code: "UKG", wing: "Pre-Primary", sections: ["A", "B"], displayOrder: 3 },
            { name: "Class 1", code: "01", wing: "Primary", sections: ["A", "B", "C"], displayOrder: 4 },
            { name: "Class 2", code: "02", wing: "Primary", sections: ["A", "B", "C"], displayOrder: 5 },
            { name: "Class 3", code: "03", wing: "Primary", sections: ["A", "B", "C"], displayOrder: 6 },
            { name: "Class 4", code: "04", wing: "Primary", sections: ["A", "B", "C"], displayOrder: 7 },
            { name: "Class 5", code: "05", wing: "Primary", sections: ["A", "B", "C"], displayOrder: 8 },
            { name: "Class 6", code: "06", wing: "Middle", sections: ["A", "B", "C"], displayOrder: 9 },
            { name: "Class 7", code: "07", wing: "Middle", sections: ["A", "B", "C"], displayOrder: 10 },
            { name: "Class 8", code: "08", wing: "Middle", sections: ["A", "B", "C"], displayOrder: 11 },
            { name: "Class 9", code: "09", wing: "Secondary", sections: ["A", "B", "C"], displayOrder: 12 },
            { name: "Class 10", code: "10", wing: "Secondary", sections: ["A", "B", "C"], displayOrder: 13 },
            { name: "Class 11", code: "11", wing: "Senior Secondary", sections: ["Sci-A", "Sci-B", "Com", "Arts"], displayOrder: 14 },
            { name: "Class 12", code: "12", wing: "Senior Secondary", sections: ["Sci-A", "Sci-B", "Com", "Arts"], displayOrder: 15 }
        ];

        classes = await Class.insertMany(defaultClasses.map(c => ({ ...c, schoolId, status: "active" })));
    }

    // Enrich each class with real student count
    const enrichedClasses = await Promise.all(
        classes.map(async (c) => {
            const count = await Student.countDocuments({ schoolId, className: c.name });
            return {
                ...c,
                id: c._id,
                studentsCount: count
            };
        })
    );

    res.status(200).json(new ApiResponse(200, enrichedClasses, "Classes retrieved successfully"));
}));

// Create a new class
router.post("/classes", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { name, code, wing, sections, displayOrder } = req.body;

    if (!name || !code) {
        throw new ApiError(400, "Class name and unique code are required");
    }

    const exists = await Class.findOne({ schoolId, code: code.trim() });
    if (exists) {
        throw new ApiError(409, `Class with code '${code}' already exists`);
    }

    const sectionsArray = Array.isArray(sections) 
        ? sections 
        : (typeof sections === "string" ? sections.split(",").map(s => s.trim()).filter(Boolean) : ["A", "B"]);

    const newClass = await Class.create({
        schoolId,
        name: name.trim(),
        code: code.trim(),
        wing: wing || "Primary",
        sections: sectionsArray.length > 0 ? sectionsArray : ["A"],
        displayOrder: Number(displayOrder) || 1,
        status: "active"
    });

    res.status(201).json(new ApiResponse(201, newClass, "Class created successfully"));
}));

// Update a class
router.put("/classes/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const targetClass = await Class.findOne({ _id: req.params.id, schoolId });

    if (!targetClass) {
        throw new ApiError(404, "Class not found");
    }

    const { name, code, wing, sections, displayOrder, status } = req.body;

    if (name) targetClass.name = name.trim();
    if (code) targetClass.code = code.trim();
    if (wing) targetClass.wing = wing;
    if (sections) {
        targetClass.sections = Array.isArray(sections) 
            ? sections 
            : sections.split(",").map(s => s.trim()).filter(Boolean);
    }
    if (displayOrder !== undefined) targetClass.displayOrder = Number(displayOrder);
    if (status) targetClass.status = status;

    await targetClass.save();
    res.status(200).json(new ApiResponse(200, targetClass, "Class updated successfully"));
}));

// Delete a class
router.delete("/classes/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const targetClass = await Class.findOneAndDelete({ _id: req.params.id, schoolId });

    if (!targetClass) {
        throw new ApiError(404, "Class not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Class removed successfully"));
}));

// ============================================================================
// 2B. SECTIONS MANAGEMENT
// ============================================================================

// Get all sections for this school
router.get("/sections", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    if (!schoolId) {
        return res.status(200).json(new ApiResponse(200, [], "No school context"));
    }

    const { classId, className } = req.query;
    const filter = { schoolId };
    if (classId && classId !== "all") filter.classId = classId;
    if (className && className !== "all") filter.className = className;

    let sections = await Section.find(filter).sort({ className: 1, name: 1 }).lean();

    // If no sections exist yet, auto-seed standard sections
    if (sections.length === 0 && (!classId || classId === "all") && (!className || className === "all")) {
        const classes = await Class.find({ schoolId });
        const defaultSeeds = [];
        
        for (const cls of classes) {
            const secNames = cls.sections && cls.sections.length > 0 ? cls.sections : ["A", "B"];
            secNames.forEach((sec, idx) => {
                defaultSeeds.push({
                    schoolId,
                    classId: cls._id,
                    className: cls.name,
                    name: sec,
                    classTeacher: idx === 0 ? "Faculty In-Charge" : "Assistant Educator",
                    roomNumber: `R-${cls.code || "10"}${idx + 1}`,
                    capacity: 45,
                    status: "active"
                });
            });
        }

        if (defaultSeeds.length > 0) {
            sections = await Section.insertMany(defaultSeeds);
        }
    }

    // Enrich with live student enrollment count
    const enrichedSections = await Promise.all(
        sections.map(async (s) => {
            const enrolled = await Student.countDocuments({
                schoolId,
                className: s.className,
                section: s.name
            });
            return {
                id: s._id,
                _id: s._id,
                classId: s.classId,
                className: s.className,
                name: s.name,
                classTeacher: s.classTeacher || "Not Assigned",
                roomNumber: s.roomNumber || "TBD",
                capacity: s.capacity || 45,
                enrolled: enrolled,
                status: s.status || "active"
            };
        })
    );

    res.status(200).json(new ApiResponse(200, enrichedSections, "Sections retrieved successfully"));
}));

// Create a new section
router.post("/sections", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { classId, className, name, classTeacher, roomNumber, capacity } = req.body;

    if (!className || !name) {
        throw new ApiError(400, "Class name and section name are required");
    }

    const trimmedSec = name.trim();
    const trimmedClass = className.trim();

    // Check duplicate
    const exists = await Section.findOne({ schoolId, className: trimmedClass, name: trimmedSec });
    if (exists) {
        throw new ApiError(409, `Section '${trimmedSec}' already exists for ${trimmedClass}`);
    }

    let targetClassId = classId;
    if (!targetClassId) {
        const foundClass = await Class.findOne({ schoolId, name: trimmedClass });
        if (foundClass) targetClassId = foundClass._id;
    }

    const section = await Section.create({
        schoolId,
        classId: targetClassId,
        className: trimmedClass,
        name: trimmedSec,
        classTeacher: classTeacher ? classTeacher.trim() : "",
        roomNumber: roomNumber ? roomNumber.trim() : "",
        capacity: Number(capacity) || 45,
        status: "active"
    });

    // Sync section name with Class model if found
    if (targetClassId) {
        await Class.findByIdAndUpdate(targetClassId, {
            $addToSet: { sections: trimmedSec }
        });
    }

    res.status(201).json(new ApiResponse(201, section, "Section created successfully"));
}));

// Update a section
router.put("/sections/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const section = await Section.findOne({ _id: req.params.id, schoolId });

    if (!section) {
        throw new ApiError(404, "Section not found");
    }

    const { classTeacher, roomNumber, capacity, status, name } = req.body;

    if (classTeacher !== undefined) section.classTeacher = classTeacher.trim();
    if (roomNumber !== undefined) section.roomNumber = roomNumber.trim();
    if (capacity !== undefined) section.capacity = Number(capacity);
    if (status !== undefined) section.status = status;
    if (name !== undefined) section.name = name.trim();

    await section.save();
    res.status(200).json(new ApiResponse(200, section, "Section updated successfully"));
}));

// Toggle section status
router.patch("/sections/:id/status", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const section = await Section.findOne({ _id: req.params.id, schoolId });

    if (!section) {
        throw new ApiError(404, "Section not found");
    }

    section.status = section.status === "active" ? "inactive" : "active";
    await section.save();

    res.status(200).json(new ApiResponse(200, section, `Section is now ${section.status.toUpperCase()}`));
}));

// Delete a section
router.delete("/sections/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const section = await Section.findOneAndDelete({ _id: req.params.id, schoolId });

    if (!section) {
        throw new ApiError(404, "Section not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Section deleted successfully"));
}));


// ============================================================================
// 3. SUBJECTS MASTER MANAGEMENT
// ============================================================================

// Get all subjects
router.get("/subjects", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { className } = req.query;
    const filter = { schoolId };

    if (className && className !== "all") {
        filter.className = className;
    }

    let subjects = await Subject.find(filter).sort({ name: 1 }).lean();

    // If no subjects exist, seed defaults
    if (subjects.length === 0 && (!className || className === "all")) {
        const defaultSubjects = [
            { className: "Class 9", name: "Mathematics", code: "MATH-09", type: "THEORY", maxMarks: 100, passingMarks: 33 },
            { className: "Class 9", name: "Science & Lab Work", code: "SCI-09", type: "BOTH", maxMarks: 100, passingMarks: 33 },
            { className: "Class 9", name: "English Language & Literature", code: "ENG-09", type: "THEORY", maxMarks: 100, passingMarks: 33 },
            { className: "Class 10", name: "Mathematics (Standard)", code: "MATH-10", type: "THEORY", maxMarks: 100, passingMarks: 33 },
            { className: "Class 10", name: "Science & Practical", code: "SCI-10", type: "BOTH", maxMarks: 100, passingMarks: 33 },
            { className: "Class 10", name: "Social Science", code: "SST-10", type: "THEORY", maxMarks: 100, passingMarks: 33 },
            { className: "Class 11", name: "Physics", code: "PHY-11", type: "BOTH", maxMarks: 100, passingMarks: 33 },
            { className: "Class 11", name: "Chemistry", code: "CHEM-11", type: "BOTH", maxMarks: 100, passingMarks: 33 },
            { className: "Class 12", name: "Computer Science & Python", code: "CS-12", type: "BOTH", maxMarks: 100, passingMarks: 33 }
        ];

        subjects = await Subject.insertMany(defaultSubjects.map(s => ({ ...s, schoolId, status: "active" })));
    }

    res.status(200).json(new ApiResponse(200, subjects, "Subjects master list retrieved"));
}));

// Create a new subject
router.post("/subjects", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { className, name, code, type, maxMarks, passingMarks } = req.body;

    if (!name || !code || !className) {
        throw new ApiError(400, "Class name, subject name, and subject code are required");
    }

    const subject = await Subject.create({
        schoolId,
        className: className.trim(),
        name: name.trim(),
        code: code.trim(),
        type: type || "THEORY",
        maxMarks: Number(maxMarks) || 100,
        passingMarks: Number(passingMarks) || 33,
        status: "active"
    });

    res.status(201).json(new ApiResponse(201, subject, "Subject registered successfully"));
}));

// Update a subject
router.put("/subjects/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const subject = await Subject.findOne({ _id: req.params.id, schoolId });

    if (!subject) {
        throw new ApiError(404, "Subject not found");
    }

    const { className, name, code, type, maxMarks, passingMarks, status } = req.body;

    if (className) subject.className = className.trim();
    if (name) subject.name = name.trim();
    if (code) subject.code = code.trim();
    if (type) subject.type = type;
    if (maxMarks !== undefined) subject.maxMarks = Number(maxMarks);
    if (passingMarks !== undefined) subject.passingMarks = Number(passingMarks);
    if (status) subject.status = status;

    await subject.save();
    res.status(200).json(new ApiResponse(200, subject, "Subject updated successfully"));
}));

// Delete a subject
router.delete("/subjects/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, schoolId });

    if (!subject) {
        throw new ApiError(404, "Subject not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Subject removed successfully"));
}));

// ============================================================================
// 4. ACADEMIC SESSIONS / YEARS
// ============================================================================

// Get all academic years
router.get("/academic-years", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const years = await AcademicYear.find({ schoolId }).sort({ startDate: -1 }).lean();

    // Count enrolled students in current session
    const totalStudents = await Student.countDocuments({ schoolId });

    const enrichedYears = years.map(y => ({
        id: y._id,
        _id: y._id,
        name: y.name,
        startDate: y.startDate,
        endDate: y.endDate,
        status: y.status.toLowerCase(),
        enrolledStudents: totalStudents,
        termType: "2 Terms (CBSE Standard)",
        terms: [
            { name: "Term 1 (Mid-Term)", start: "Apr", end: "Sep" },
            { name: "Term 2 (Annual)", start: "Oct", end: "Mar" }
        ]
    }));

    res.status(200).json(new ApiResponse(200, enrichedYears, "Academic years retrieved"));
}));

// Create academic year
router.post("/academic-years", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { name, startDate, endDate, makeActive } = req.body;

    if (!name || !startDate || !endDate) {
        throw new ApiError(400, "Academic year name, start date, and end date are required");
    }

    if (makeActive) {
        await AcademicYear.updateMany({ schoolId }, { status: "COMPLETED" });
    }

    const year = await AcademicYear.create({
        schoolId,
        name: name.trim(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: makeActive ? "ACTIVE" : "UPCOMING"
    });

    res.status(201).json(new ApiResponse(201, year, "Academic session created successfully"));
}));

// Switch active academic year
router.put("/academic-years/:id/active", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);

    // Deactivate all others
    await AcademicYear.updateMany({ schoolId }, { status: "COMPLETED" });

    // Activate selected
    const activeYear = await AcademicYear.findOneAndUpdate(
        { _id: req.params.id, schoolId },
        { status: "ACTIVE" },
        { new: true }
    );

    if (!activeYear) {
        throw new ApiError(404, "Academic year session not found");
    }

    res.status(200).json(new ApiResponse(200, activeYear, `Session ${activeYear.name} is now the active academic year`));
}));

// Check SMTP & Credential Dispatch Status for Director Hub
router.get("/access-status", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN"]), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const school = schoolId ? await School.findById(schoolId).select("name code subdomain").lean() : null;
    res.status(200).json(new ApiResponse(200, {
        smtpConfigured: isSmtpConfigured(),
        smtpFrom: process.env.SMTP_FROM || process.env.SMTP_USER || "",
        schoolName: school?.name || "",
        schoolCode: school?.code || "",
        subdomain: school?.subdomain || ""
    }, "Access hub status retrieved"));
}));

export default router;
