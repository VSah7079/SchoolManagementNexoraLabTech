import { Router } from "express";
import { Exam } from "../models/Exam.js";
import { Result } from "../models/Result.js";
import { Student } from "../models/Student.js";
import { Parent } from "../models/Parent.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { LessonPlan } from "../models/LessonPlan.js";
import { Teacher } from "../models/Teacher.js";
import { Fee } from "../models/Fee.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import { Admission } from "../models/Admission.js";
import { LeaveRequest } from "../models/LeaveRequest.js";
import { Notice } from "../models/Notice.js";
import { Attendance } from "../models/Attendance.js";
import { Homework } from "../models/Homework.js";
import { HomeworkSubmission } from "../models/HomeworkSubmission.js";
import { Assignment } from "../models/Assignment.js";
import { AssignmentSubmission } from "../models/AssignmentSubmission.js";
import { StudyMaterial } from "../models/StudyMaterial.js";
import { Timetable } from "../models/Timetable.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.use(verifyJWT);

router.get("/timetable", asyncHandler(async (req, res) => {
    const query = { schoolId: req.user.schoolId, status: "PUBLISHED" };
    const { classId, section } = req.query;

    if (req.user.role === "STUDENT" || req.user.role === "PARENT") {
        let student;
        if (req.user.role === "STUDENT") {
            student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        } else {
            const parent = await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
            student = parent?.children?.length
                ? await Student.findOne({ _id: parent.children[0], schoolId: req.user.schoolId })
                : null;
        }
        if (!student) return res.status(200).json(new ApiResponse(200, [], "No student profile found"));
        query.className = student.className;
        query.section = student.section;
    } else {
        if (classId) query.classId = classId;
        if (section) query.section = section;
    }

    const timetables = await Timetable.find(query).sort({ className: 1, section: 1 });
    res.status(200).json(new ApiResponse(200, timetables, "Timetables retrieved"));
}));

router.put("/timetable", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { classId, className, section, classTeacher, roomNumber, schedule } = req.body;
    if (!classId || !className || !section || !schedule) {
        throw new ApiError(400, "Class, section, and schedule are required");
    }

    const timetable = await Timetable.findOneAndUpdate(
        { schoolId: req.user.schoolId, classId, section },
        {
            schoolId: req.user.schoolId, classId, className, section,
            classTeacher: classTeacher || "", roomNumber: roomNumber || "", schedule, status: "PUBLISHED"
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(200).json(new ApiResponse(200, timetable, "Timetable saved"));
}));

router.get("/homework", asyncHandler(async (req, res) => {
    const query = { schoolId: req.user.schoolId, status: "PUBLISHED" };

    if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!student) return res.status(200).json(new ApiResponse(200, [], "No student profile found"));
        query.className = student.className;
        query.section = student.section;
    }

    const homework = await Homework.find(query)
        .populate("teacherId", "name")
        .sort({ dueDate: 1 });
    res.status(200).json(new ApiResponse(200, homework, "Homework retrieved"));
}));

router.post("/homework", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { subject, title, description, className, section, dueDate } = req.body;
    if (!subject || !title || !description || !className || !dueDate) {
        throw new ApiError(400, "Subject, title, description, class, and due date are required");
    }

    const teacher = await Teacher.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    const homework = await Homework.create({
        schoolId: req.user.schoolId,
        teacherId: teacher?._id,
        subject,
        title,
        description,
        className,
        section: section || "",
        dueDate: new Date(dueDate)
    });

    res.status(201).json(new ApiResponse(201, homework, "Homework published"));
}));

router.get("/homework/submissions", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const submissions = await HomeworkSubmission.find({ schoolId: req.user.schoolId })
        .populate("homeworkId", "subject title")
        .populate("studentId", "name admissionNumber className section")
        .sort({ submittedAt: -1 });
    res.status(200).json(new ApiResponse(200, submissions, "Homework submissions retrieved"));
}));

router.post("/homework/:homeworkId/submissions", asyncHandler(async (req, res) => {
    const { fileUrl, fileName, notes } = req.body;
    if (!fileUrl || !fileName) throw new ApiError(400, "Submitted file URL and file name are required");

    const homework = await Homework.findOne({ _id: req.params.homeworkId, schoolId: req.user.schoolId, status: "PUBLISHED" });
    if (!homework) throw new ApiError(404, "Homework not found");

    const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(403, "Only a student can submit homework");
    if (student.className !== homework.className || (homework.section && student.section !== homework.section)) {
        throw new ApiError(403, "This homework is not assigned to your class");
    }

    const submission = await HomeworkSubmission.findOneAndUpdate(
        { homeworkId: homework._id, studentId: student._id },
        { schoolId: req.user.schoolId, fileUrl, fileName, notes: notes || "", status: "SUBMITTED", submittedAt: new Date() },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(new ApiResponse(201, submission, "Homework submitted"));
}));

router.patch("/homework/submissions/:submissionId/grade", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { score, feedback } = req.body;
    if (!score || !feedback) throw new ApiError(400, "Score and feedback are required");

    const submission = await HomeworkSubmission.findOneAndUpdate(
        { _id: req.params.submissionId, schoolId: req.user.schoolId },
        { score, feedback, status: "GRADED", gradedAt: new Date() },
        { new: true }
    );
    if (!submission) throw new ApiError(404, "Homework submission not found");
    res.status(200).json(new ApiResponse(200, submission, "Homework graded"));
}));

router.get("/assignments", asyncHandler(async (req, res) => {
    const query = { schoolId: req.user.schoolId, status: "PUBLISHED" };
    if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!student) return res.status(200).json(new ApiResponse(200, [], "No student profile found"));
        query.className = student.className;
        query.section = student.section;
    }
    const assignments = await Assignment.find(query).populate("teacherId", "name").sort({ dueDate: 1 });
    res.status(200).json(new ApiResponse(200, assignments, "Assignments retrieved"));
}));

router.post("/assignments", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { subject, title, description, weight, maxMarks, className, section, dueDate } = req.body;
    if (!subject || !title || !description || !className || !dueDate || !Number.isFinite(Number(maxMarks))) {
        throw new ApiError(400, "Subject, title, description, class, due date, and max marks are required");
    }
    const teacher = await Teacher.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    const assignment = await Assignment.create({
        schoolId: req.user.schoolId, teacherId: teacher?._id, subject, title, description,
        weight: weight || "", maxMarks: Number(maxMarks), className, section: section || "", dueDate: new Date(dueDate)
    });
    res.status(201).json(new ApiResponse(201, assignment, "Assignment published"));
}));

router.get("/assignments/submissions", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const submissions = await AssignmentSubmission.find({ schoolId: req.user.schoolId })
        .populate("assignmentId", "subject title maxMarks")
        .populate("studentId", "name admissionNumber className section")
        .sort({ submittedAt: -1 });
    res.status(200).json(new ApiResponse(200, submissions, "Assignment submissions retrieved"));
}));

router.get("/submissions/me", checkRole(["STUDENT"]), asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    if (!student) {
        return res.status(200).json(new ApiResponse(200, { homework: [], assignments: [] }, "No student profile found"));
    }

    const [homework, assignments] = await Promise.all([
        HomeworkSubmission.find({ schoolId: req.user.schoolId, studentId: student._id })
            .populate("homeworkId", "subject title dueDate")
            .sort({ submittedAt: -1 }),
        AssignmentSubmission.find({ schoolId: req.user.schoolId, studentId: student._id })
            .populate("assignmentId", "subject title dueDate")
            .sort({ submittedAt: -1 })
    ]);

    res.status(200).json(
        new ApiResponse(200, { homework, assignments }, "Your academic submissions retrieved")
    );
}));

router.post("/assignments/:assignmentId/submissions", asyncHandler(async (req, res) => {
    const { fileUrl, fileName } = req.body;
    if (!fileUrl || !fileName) throw new ApiError(400, "Submitted file URL and file name are required");
    const assignment = await Assignment.findOne({ _id: req.params.assignmentId, schoolId: req.user.schoolId, status: "PUBLISHED" });
    if (!assignment) throw new ApiError(404, "Assignment not found");
    const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(403, "Only a student can submit assignments");
    if (student.className !== assignment.className || (assignment.section && student.section !== assignment.section)) {
        throw new ApiError(403, "This assignment is not assigned to your class");
    }
    const submission = await AssignmentSubmission.findOneAndUpdate(
        { assignmentId: assignment._id, studentId: student._id },
        { schoolId: req.user.schoolId, fileUrl, fileName, status: "SUBMITTED", submittedAt: new Date() },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(new ApiResponse(201, submission, "Assignment submitted"));
}));

router.patch("/assignments/submissions/:submissionId/grade", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { marksObtained, feedback } = req.body;
    if (!Number.isFinite(Number(marksObtained)) || !feedback?.trim()) throw new ApiError(400, "Marks and feedback are required");
    const submission = await AssignmentSubmission.findOneAndUpdate(
        { _id: req.params.submissionId, schoolId: req.user.schoolId },
        { marksObtained: Number(marksObtained), feedback: feedback.trim(), status: "GRADED", gradedAt: new Date() },
        { new: true }
    );
    if (!submission) throw new ApiError(404, "Assignment submission not found");
    res.status(200).json(new ApiResponse(200, submission, "Assignment graded"));
}));

router.get("/study-materials", asyncHandler(async (req, res) => {
    const query = { schoolId: req.user.schoolId, status: "PUBLISHED" };
    const materials = await StudyMaterial.find(query).populate("teacherId", "name").sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, materials, "Study materials retrieved"));
}));

router.post("/study-materials", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const { subject, title, description, fileType, url, fileName, fileSize, className, section } = req.body;
    if (!subject || !title || !description || !fileType || !url) {
        throw new ApiError(400, "Subject, title, description, file type, and URL are required");
    }
    const teacher = await Teacher.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    const material = await StudyMaterial.create({
        schoolId: req.user.schoolId, teacherId: teacher?._id, subject, title, description,
        fileType, url, fileName: fileName || "", fileSize, className: className || "", section: section || ""
    });
    res.status(201).json(new ApiResponse(201, material, "Study material published"));
}));

router.delete("/study-materials/:materialId", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const material = await StudyMaterial.findOneAndUpdate(
        { _id: req.params.materialId, schoolId: req.user.schoolId },
        { status: "ARCHIVED" }, { new: true }
    );
    if (!material) throw new ApiError(404, "Study material not found");
    res.status(200).json(new ApiResponse(200, material, "Study material archived"));
}));

// Get exams
router.get("/exams", asyncHandler(async (req, res) => {
    const exams = await Exam.find({ schoolId: req.user.schoolId });
    res.status(200).json(new ApiResponse(200, exams, "Exams list retrieved"));
}));

// Create exam
router.post("/exams", asyncHandler(async (req, res) => {
    const { name, type, startDate, endDate } = req.body;

    if (!name || !type || !startDate || !endDate) {
        throw new ApiError(400, "Exam name, type, start and end dates are required");
    }

    const exam = await Exam.create({
        schoolId: req.user.schoolId,
        name,
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate)
    });

    res.status(201).json(new ApiResponse(201, exam, "Exam created successfully"));
}));

// Get results
router.get("/results", asyncHandler(async (req, res) => {
    const { studentId, examId } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (req.user.role === "STUDENT") {
        const studentProfile = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!studentProfile) {
            return res.status(200).json(new ApiResponse(200, [], "No student profile found"));
        }
        query.studentId = studentProfile._id;
    } else if (req.user.role === "PARENT") {
        const parentProfile = await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!parentProfile || !parentProfile.children || parentProfile.children.length === 0) {
            return res.status(200).json(new ApiResponse(200, [], "No child profiles found"));
        }
        if (studentId) {
            if (!parentProfile.children.map(id => id.toString()).includes(studentId.toString())) {
                throw new ApiError(403, "You do not have permission to view this student's results");
            }
            query.studentId = studentId;
        } else {
            query.studentId = { $in: parentProfile.children };
        }
    } else {
        if (studentId) query.studentId = studentId;
    }

    if (examId) query.examId = examId;

    const results = await Result.find(query);
    res.status(200).json(new ApiResponse(200, results, "Results list retrieved"));
}));

// Post result
router.post("/results", asyncHandler(async (req, res) => {
    const { studentId, examId, subject, marksObtained, maximumMarks, passingMarks } = req.body;

    if (!studentId || !examId || !subject || marksObtained === undefined) {
        throw new ApiError(400, "Student ID, Exam ID, subject, and marks obtained are required");
    }

    const result = await Result.create({
        schoolId: req.user.schoolId,
        studentId,
        examId,
        subject,
        marksObtained,
        maximumMarks: maximumMarks || 100,
        passingMarks: passingMarks || 33
    });

    res.status(201).json(new ApiResponse(201, result, "Subject result logged"));
}));

// Get all academic years
router.get("/years", asyncHandler(async (req, res) => {
    const years = await AcademicYear.find({ schoolId: req.user.schoolId }).sort({ startDate: -1 });
    res.status(200).json(new ApiResponse(200, years, "Academic years retrieved"));
}));

// Create academic year
router.post("/years", asyncHandler(async (req, res) => {
    const { name, startDate, endDate, status } = req.body;

    if (!name || !startDate || !endDate) {
        throw new ApiError(400, "Academic year name, start date, and end date are required");
    }

    const year = await AcademicYear.create({
        schoolId: req.user.schoolId,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: status || "UPCOMING"
    });

    res.status(201).json(new ApiResponse(201, year, "Academic year created"));
}));

// Get all lesson plans
router.get("/lesson-plans", asyncHandler(async (req, res) => {
    const plans = await LessonPlan.find({ schoolId: req.user.schoolId });
    res.status(200).json(new ApiResponse(200, plans, "Lesson plans progress retrieved"));
}));

// Create/update lesson plan progress
router.post("/lesson-plans", asyncHandler(async (req, res) => {
    const { teacherId, subject, className, chapterName, status, progressPercentage } = req.body;

    if (!teacherId || !subject || !className || !chapterName) {
        throw new ApiError(400, "Teacher ID, subject, className, and chapterName are required");
    }

    const plan = await LessonPlan.findOneAndUpdate(
        { schoolId: req.user.schoolId, teacherId, subject, className, chapterName },
        { status: status || "PLANNED", progressPercentage: progressPercentage || 0 },
        { new: true, upsert: true }
    );

    res.status(200).json(new ApiResponse(200, plan, "Lesson plan progress updated"));
}));

// Generate academic remarks using AI or advanced programmatic model
router.post("/generate-remarks", asyncHandler(async (req, res) => {
    const { name, marks, attendance, tone = "balanced" } = req.body;

    if (!name || !marks) {
        throw new ApiError(400, "Student name and marks are required for generating remarks");
    }

    // Calculate overall statistics
    const subjects = Object.keys(marks);
    const totalSubjects = subjects.length;
    if (totalSubjects === 0) {
        throw new ApiError(400, "No marks subjects provided");
    }

    let totalObtained = 0;
    let weakSubjects = [];
    let strongSubjects = [];

    for (const sub of subjects) {
        const score = Number(marks[sub]);
        totalObtained += score;
        if (score >= 85) {
            strongSubjects.push(sub);
        } else if (score < 50) {
            weakSubjects.push(sub);
        }
    }

    const percentage = Math.round((totalObtained / (totalSubjects * 100)) * 100);
    const att = Number(attendance) || 100;

    // Build sentence structure based on tone
    let remark = "";
    
    // Format subjects nicely
    const formatSubjects = (list) => {
        if (list.length === 0) return "";
        if (list.length === 1) return list[0].toUpperCase();
        return list.slice(0, -1).map(s => s.toUpperCase()).join(", ") + " and " + list[list.length - 1].toUpperCase();
    };

    const strongStr = formatSubjects(strongSubjects);
    const weakStr = formatSubjects(weakSubjects);

    if (tone === "encouraging") {
        if (percentage >= 90) {
            remark = `${name} has shown outstanding performance this term, achieving an impressive ${percentage}%. They have shown stellar mastery in ${strongStr || "all subjects"}. Keep up this fantastic momentum!`;
        } else if (percentage >= 75) {
            remark = `A very promising performance by ${name} with ${percentage}%. Their dedication in ${strongStr || "their studies"} is highly commendable. With a little more attention to consistency, they are fully capable of achieving top grades.`;
        } else if (percentage >= 50) {
            remark = `${name} has worked hard to score ${percentage}%. They are doing particularly well in ${strongStr || "class participation"}. I encourage ${name} to keep asking questions and build on their strengths next term.`;
        } else {
            remark = `${name} has shown genuine effort, but needs additional guidance to improve. I have full confidence that with regular practice, especially in ${weakStr || "academic concepts"}, they will shine.`;
        }
    } else if (tone === "strict") {
        if (percentage >= 90) {
            remark = `Excellent academic standing of ${percentage}%. However, ${name} must maintain this standard and ensure they do not become complacent. Continued focus is required.`;
        } else if (percentage >= 75) {
            remark = `${name} obtained ${percentage}%, showing decent work but clearly performing below their true potential. They need to display more seriousness and discipline in their daily assignments.`;
        } else if (percentage >= 50) {
            remark = `${name} secured ${percentage}%. This performance is average and requires immediate improvement. Special focus is required to clear foundational concepts, particularly in ${weakStr || "underperforming subjects"}.`;
        } else {
            remark = `Critical attention required. ${name}'s percentage of ${percentage}% is highly unsatisfactory. They are failing to meet the passing standards in ${weakStr || "core areas"}. Daily remedial study and strict monitoring are mandatory.`;
        }
    } else if (tone === "constructive") {
        if (percentage >= 90) {
            remark = `${name} is an exceptionally bright student with ${percentage}% marks. Their analytical skills in ${strongStr || "all subjects"} are superb. Suggesting they take up advanced peer mentoring to further hone their leadership.`;
        } else if (percentage >= 75) {
            remark = `${name} has achieved a solid ${percentage}%. While they excel in ${strongStr || "several topics"}, they should spend more time revising ${weakStr || "other key concepts"} to reach the next tier of excellence.`;
        } else if (percentage >= 50) {
            remark = `${name} has completed the term with ${percentage}%. While their effort in ${strongStr || "some areas"} is clear, they need a structured study plan to improve their score in ${weakStr || "areas of difficulty"}.`;
        } else {
            remark = `${name} requires targeted intervention. Scoring ${percentage}% indicates difficulty in keeping pace with the class syllabus. Focus should be on regular revisions and remedial classes in ${weakStr || "weak subjects"}.`;
        }
    } else { // default: balanced
        if (percentage >= 90) {
            remark = `${name} has delivered an exemplary performance this term with ${percentage}%. They have demonstrated clear understanding of all concepts, especially in ${strongStr || "academic studies"}. Excellent work!`;
        } else if (percentage >= 75) {
            remark = `A commendable performance by ${name}, scoring ${percentage}%. They are active in class and show great aptitude. A bit more focus on ${weakStr || "minor areas"} will lead to even better outcomes.`;
        } else if (percentage >= 50) {
            remark = `${name} is a capable student who has scored ${percentage}% this term. With regular attendance (currently ${att}%) and consistent preparation, they can easily elevate their grades.`;
        } else {
            remark = `${name} requires regular support and self-study. A score of ${percentage}% and attendance rate of ${att}% suggest that more consistency and homework check-ins are necessary.`;
        }
    }

    // Include warning for low attendance if attendance is less than 75%
    if (att < 75) {
        remark += ` Additionally, their attendance is ${att}%, which is below the mandatory 75% limit and is negatively impacting their learning progress.`;
    }

    res.status(200).json(new ApiResponse(200, { remarks: remark }, "AI remarks generated successfully"));
}));

// Comprehensive Live School Dashboard Aggregator
router.get("/dashboard-summary", asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];

    if (!schoolId) {
        return res.status(200).json(new ApiResponse(200, {
            counts: { totalStudents: 0, activeStudents: 0, totalTeachers: 0, activeTeachers: 0, totalParents: 0, pendingAdmissions: 0, pendingLeaves: 0 },
            attendance: { avgAttendance: 0, presentToday: 0, totalToday: 0 },
            finance: { totalFeeTarget: 0, totalFeeCollected: 0, totalFeePending: 0, totalExpenses: 0, netSurplus: 0, collectionRate: 0 },
            financialFlow: [],
            wingDistribution: [],
            admissionFunnel: [],
            academicTrend: [],
            teacherActivity: [],
            leaveRequests: [],
            recentTransactions: [],
            notices: []
        }, "No school context found"));
    }

    // 1. Basic Counts
    const totalStudents = await Student.countDocuments({ schoolId });
    const activeStudents = await Student.countDocuments({ schoolId, status: "ACTIVE" });
    const totalTeachers = await Teacher.countDocuments({ schoolId });
    const activeTeachers = await Teacher.countDocuments({ schoolId, status: "ACTIVE" });
    const totalParents = await Parent.countDocuments({ schoolId });
    const pendingAdmissions = await Admission.countDocuments({ schoolId, status: { $in: ["ENQUIRY", "APPLICATION", "VERIFIED"] } });
    const pendingLeaves = await LeaveRequest.countDocuments({ schoolId, status: "PENDING" });

    // 2. Attendance
    const students = await Student.find({ schoolId }, "attendancePercentage className section gender name admissionNumber");
    const avgAttendance = students.length > 0
        ? Math.round((students.reduce((acc, s) => acc + (s.attendancePercentage || 0), 0) / students.length) * 10) / 10
        : 0;

    const presentToday = Math.round(activeStudents * (avgAttendance / 100));

    // 3. Finance totals
    const fees = await Fee.find({ schoolId });
    const payments = await Payment.find({ schoolId })
        .populate("studentId", "name admissionNumber className section")
        .sort({ paymentDate: -1 });
    const expenses = await Expense.find({ schoolId }).sort({ date: -1 });

    const totalFeeTarget = fees.reduce((sum, f) => sum + (f.amount || 0), 0);
    const totalFeeCollected = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalFeePending = Math.max(0, totalFeeTarget - totalFeeCollected);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const netSurplus = totalFeeCollected - totalExpenses;
    const collectionRate = totalFeeTarget > 0 ? Math.round((totalFeeCollected / totalFeeTarget) * 100) : (totalFeeCollected > 0 ? 100 : 0);

    // 4. Financial Flow Monthly (last 6 months)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyFlowMap = {};
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const mKey = `${monthNames[d.getMonth()]}`;
        monthlyFlowMap[mKey] = { month: mKey, inflow: 0, outflow: 0, surplus: 0 };
    }

    payments.forEach(p => {
        const mName = monthNames[new Date(p.paymentDate).getMonth()];
        if (monthlyFlowMap[mName]) {
            monthlyFlowMap[mName].inflow += p.amount;
        }
    });

    expenses.forEach(e => {
        const mName = monthNames[new Date(e.date).getMonth()];
        if (monthlyFlowMap[mName]) {
            monthlyFlowMap[mName].outflow += e.amount;
        }
    });

    const financialFlow = Object.values(monthlyFlowMap).map(m => {
        const inflowLakh = Math.round((m.inflow / 100000) * 10) / 10;
        const outflowLakh = Math.round((m.outflow / 100000) * 10) / 10;
        return {
            month: m.month,
            inflow: inflowLakh,
            outflow: outflowLakh,
            surplus: Math.round((inflowLakh - outflowLakh) * 10) / 10
        };
    });

    // 5. Wing Distribution
    const wingCounts = {
        "Pre-Primary (Play-UKG)": 0,
        "Primary Wing (1st-5th)": 0,
        "Middle Wing (6th-8th)": 0,
        "Secondary Wing (9th-10th)": 0,
        "Sr. Secondary (11th-12th)": 0
    };

    students.forEach(s => {
        const c = (s.className || "").toLowerCase();
        if (c.includes("nur") || c.includes("lkg") || c.includes("ukg") || c.includes("play")) {
            wingCounts["Pre-Primary (Play-UKG)"]++;
        } else if (c.includes("11") || c.includes("12")) {
            wingCounts["Sr. Secondary (11th-12th)"]++;
        } else if (c.includes("9") || c.includes("10")) {
            wingCounts["Secondary Wing (9th-10th)"]++;
        } else if (c.includes("6") || c.includes("7") || c.includes("8")) {
            wingCounts["Middle Wing (6th-8th)"]++;
        } else {
            wingCounts["Primary Wing (1st-5th)"]++;
        }
    });

    const wingMeta = [
        { wing: "Pre-Primary (Play-UKG)", color: "#EC4899", bg: "bg-pink-500", text: "text-pink-600" },
        { wing: "Primary Wing (1st-5th)", color: "#3B82F6", bg: "bg-blue-500", text: "text-blue-600" },
        { wing: "Middle Wing (6th-8th)", color: "#8B5CF6", bg: "bg-purple-500", text: "text-purple-600" },
        { wing: "Secondary Wing (9th-10th)", color: "#10B981", bg: "bg-emerald-500", text: "text-emerald-600" },
        { wing: "Sr. Secondary (11th-12th)", color: "#F59E0B", bg: "bg-amber-500", text: "text-amber-600" }
    ];

    const totalStudentsCount = students.length;
    const wingDistribution = wingMeta.map(wm => {
        const count = wingCounts[wm.wing] || 0;
        const percentage = totalStudentsCount > 0
            ? Math.round((count / totalStudentsCount) * 1000) / 10
            : 0;
        return {
            wing: wm.wing,
            count,
            percentage,
            color: wm.color,
            bg: wm.bg,
            text: wm.text
        };
    });

    // 6. Admissions Funnel
    const admissions = await Admission.find({ schoolId });
    const funnelStages = [
        { name: "Inquiries", statusKey: "ENQUIRY", fill: "#3B82F6" },
        { name: "Applications", statusKey: "APPLICATION", fill: "#6366F1" },
        { name: "Interviews", statusKey: "VERIFIED", fill: "#8B5CF6" },
        { name: "Approved", statusKey: "APPROVED", fill: "#EC4899" },
        { name: "Confirmed", statusKey: "CONFIRMED", fill: "#10B981" }
    ];
    const admissionFunnel = funnelStages.map(stage => {
        const count = admissions.filter(a => a.status === stage.statusKey).length;
        return {
            name: stage.name,
            count,
            fill: stage.fill
        };
    });

    // 7. Academic Trend Data
    const exams = await Exam.find({ schoolId });
    const results = await Result.find({ schoolId });
    let academicTrend = [];
    if (exams.length > 0) {
        academicTrend = exams.map(exam => {
            const examResults = results.filter(r => r.examId && r.examId.toString() === exam._id.toString());
            const totalScore = examResults.reduce((sum, r) => sum + (r.marksObtained || 0), 0);
            const totalMax = examResults.reduce((sum, r) => sum + (r.maximumMarks || 100), 0);
            const score = totalMax > 0 ? Math.round((totalScore / totalMax) * 1000) / 10 : 0;
            const distinctionCount = examResults.filter(r => (r.marksObtained / (r.maximumMarks || 100)) >= 0.75).length;
            const distinctionPct = examResults.length > 0 ? Math.round((distinctionCount / examResults.length) * 100) : 0;
            return {
                name: exam.name,
                score,
                distinction: distinctionPct,
                target: 85
            };
        });
    }
    // 8. Teacher Activity
    const teachersList = await Teacher.find({ schoolId });
    const teacherActivity = teachersList.map(t => ({
        id: t._id,
        name: t.name,
        subject: (t.subjects && t.subjects.length > 0) ? t.subjects.join(", ") : t.department,
        department: t.department,
        attendance: 96,
        syllabus: 90,
        lessonPlan: 95,
        grading: 94,
        status: t.status === "ACTIVE" ? "Active" : "Inactive"
    }));

    // 9. Leave Requests
    const leaveRequests = await LeaveRequest.find({ schoolId }).sort({ createdAt: -1 }).limit(10);

    // 10. Recent Transactions
    const recentTransactions = payments.slice(0, 8).map(p => {
        const student = p.studentId || {};
        return {
            id: p.receiptNumber || `TXN-${p._id.toString().slice(-4)}`,
            student: student.name || "Student",
            class: student.className ? `${student.className}-${student.section || "A"}` : "Class 10-A",
            amount: `₹${(p.amount || 0).toLocaleString("en-IN")}`,
            type: p.feeId?.title || "Tuition + Term Fee",
            method: p.paymentMethod || "UPI",
            time: new Date(p.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
        };
    });

    // 11. Latest Notices
    const notices = await Notice.find({ schoolId }).sort({ publishDate: -1 }).limit(6);

    res.status(200).json(new ApiResponse(200, {
        counts: {
            totalStudents,
            activeStudents,
            totalTeachers,
            activeTeachers,
            totalParents,
            pendingAdmissions,
            pendingLeaves
        },
        attendance: {
            avgAttendance,
            presentToday,
            totalToday: activeStudents
        },
        finance: {
            totalFeeTarget,
            totalFeeCollected,
            totalFeePending,
            totalExpenses,
            netSurplus,
            collectionRate
        },
        financialFlow,
        wingDistribution,
        admissionFunnel,
        academicTrend,
        teacherActivity,
        leaveRequests,
        recentTransactions,
        notices
    }, "Dashboard summary retrieved successfully"));
}));

router.get("/at-risk-insights", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"]), asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId;
    const now = new Date();

    const [students, fees, results] = await Promise.all([
        Student.find({ schoolId, status: "ACTIVE" })
            .select("name admissionNumber className section phone attendancePercentage")
            .lean(),
        Fee.find({ schoolId }).select("studentId amount paidAmount dueDate status").lean(),
        Result.find({ schoolId }).select("studentId subject marksObtained maximumMarks").lean()
    ]);

    const overdueByStudent = new Map();
    for (const fee of fees) {
        const balance = Math.max(0, (fee.amount || 0) - (fee.paidAmount || 0));
        if (balance <= 0) continue;
        const due = fee.dueDate ? new Date(fee.dueDate) : null;
        if (!due || due >= now) continue;
        const sid = String(fee.studentId);
        const current = overdueByStudent.get(sid) || { balance: 0, count: 0 };
        current.balance += balance;
        current.count += 1;
        overdueByStudent.set(sid, current);
    }

    const marksByStudent = new Map();
    for (const r of results) {
        const sid = String(r.studentId);
        const max = (r.maximumMarks && r.maximumMarks > 0) ? r.maximumMarks : 100;
        const pct = ((r.marksObtained || 0) / max) * 100;
        const current = marksByStudent.get(sid) || { obtained: 0, max: 0, lowSubjects: [] };
        current.obtained += (r.marksObtained || 0);
        current.max += max;
        if (pct < 35 && r.subject) current.lowSubjects.push(r.subject);
        marksByStudent.set(sid, current);
    }

    const flaggedStudents = [];
    let attendanceRiskCount = 0;
    let feeRiskCount = 0;
    let academicRiskCount = 0;
    let totalOverdueExposure = 0;

    for (const student of students) {
        const sid = String(student._id);
        const attendancePct = typeof student.attendancePercentage === "number" ? student.attendancePercentage : 100;
        const overdue = overdueByStudent.get(sid) || { balance: 0, count: 0 };
        const marks = marksByStudent.get(sid);
        const examAvg = marks && marks.max > 0 ? Math.round((marks.obtained / marks.max) * 1000) / 10 : null;

        const reasons = [];
        const categories = [];
        let riskScore = 0;

        if (attendancePct < 75) {
            attendanceRiskCount += 1;
            categories.push("ATTENDANCE");
            riskScore += attendancePct < 65 ? 45 : 25;
            reasons.push(`Attendance ${attendancePct.toFixed(0)}% (below 75% norm)`);
        }
        if (overdue.balance > 0) {
            feeRiskCount += 1;
            totalOverdueExposure += overdue.balance;
            categories.push("FEES");
            riskScore += overdue.balance >= 10000 || overdue.count > 1 ? 40 : 22;
            reasons.push(`Overdue ₹${overdue.balance.toLocaleString("en-IN")} (${overdue.count} invoice${overdue.count === 1 ? "" : "s"})`);
        }
        if ((examAvg !== null && examAvg < 50) || (marks && marks.lowSubjects.length > 0)) {
            academicRiskCount += 1;
            categories.push("ACADEMICS");
            riskScore += examAvg !== null && examAvg < 40 ? 40 : 24;
            if (examAvg !== null && examAvg < 50) {
                reasons.push(`Exam average ${examAvg}% (<50%)`);
            } else if (marks && marks.lowSubjects.length > 0) {
                reasons.push(`Low score in ${marks.lowSubjects.join(", ")}`);
            }
        }

        if (reasons.length > 0) {
            flaggedStudents.push({
                studentId: sid,
                name: student.name,
                admissionNumber: student.admissionNumber,
                className: student.className,
                section: student.section,
                phone: student.phone || "",
                attendancePercentage: attendancePct,
                examAverage: examAvg,
                overdueBalance: overdue.balance,
                overdueInvoices: overdue.count,
                categories,
                reasons,
                riskScore,
                riskLevel: riskScore >= 45 || reasons.length >= 2 ? "HIGH" : "MEDIUM"
            });
        }
    }

    flaggedStudents.sort((a, b) => b.riskScore - a.riskScore);

    res.status(200).json(new ApiResponse(200, {
        summary: {
            totalActiveStudents: students.length,
            totalFlagged: flaggedStudents.length,
            attendanceRiskCount,
            feeRiskCount,
            academicRiskCount,
            totalOverdueExposure
        },
        flaggedStudents
    }, "At-risk student insights calculated successfully"));
}));

export default router;
