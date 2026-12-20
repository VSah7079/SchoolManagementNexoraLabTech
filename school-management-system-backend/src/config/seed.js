import { School } from "../models/School.js";
import { User } from "../models/User.js";
import { Teacher } from "../models/Teacher.js";
import { Student } from "../models/Student.js";
import { Parent } from "../models/Parent.js";
import { Fee } from "../models/Fee.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import { Admission } from "../models/Admission.js";
import { LeaveRequest } from "../models/LeaveRequest.js";
import { Exam } from "../models/Exam.js";
import { Result } from "../models/Result.js";
import { Notice } from "../models/Notice.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { Plan } from "../models/Plan.js";
import { SubscriptionInvoice } from "../models/SubscriptionInvoice.js";
import { PlatformSetting } from "../models/PlatformSetting.js";
import { AuditLog } from "../models/AuditLog.js";
import { Certificate } from "../models/Certificate.js";

export const seedDB = async () => {
    try {
        console.log("Checking database seed requirements...");

        // 1. Ensure School exists
        let school = await School.findOne({ code: "ABC12345" });
        if (!school) {
            school = await School.create({
                name: "ABC Public School",
                code: "ABC12345",
                subdomain: "abc",
                email: "info@abcpublic.com",
                phone: "+91 99999 88888",
                address: "Sector 15, Dwarka, New Delhi",
                establishedYear: 2010,
                status: "ACTIVE",
                subscriptionPlan: "PREMIUM",
                subscriptionStatus: "ACTIVE",
                subscriptionExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            });
            console.log("Seeded default school: ABC Public School");
        }

        const schoolId = school._id;

        // Ensure Academic Year exists
        let academicYear = await AcademicYear.findOne({ schoolId });
        if (!academicYear) {
            academicYear = await AcademicYear.create({
                schoolId,
                name: "2026-27",
                startDate: new Date("2026-04-01"),
                endDate: new Date("2027-03-31"),
                status: "ACTIVE"
            });
        }

        // Helper to ensure a user exists
        const ensureUser = async (name, email, password, role, phone = "+91 98765 00000") => {
            let user = await User.findOne({ email });
            if (!user) {
                user = await User.create({
                    schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
                    name,
                    email,
                    password,
                    role,
                    phone,
                    status: "ACTIVE"
                });
                console.log(`Seeded User for role ${role}: ${email}`);
            }
            return user;
        };

        // 2. Seed Users for each role
        const superAdminUser = await ensureUser("System Super Admin", "superadmin@school.com", "password123", "SUPER_ADMIN", "+91 99999 99999");
        if (superAdminUser && superAdminUser.schoolId) {
            await User.updateOne({ _id: superAdminUser._id }, { $unset: { schoolId: 1 } });
        }
        const directorUser = await ensureUser("Director Vijay Kumar", "director@school.com", "password123", "DIRECTOR", "+91 98765 00001");
        const principalUser = await ensureUser("Mrs. Shanti Sharma", "principal@school.com", "password123", "PRINCIPAL", "+91 98765 00002");
        const teacherUser = await ensureUser("Mr. Raj Kumar", "teacher@school.com", "password123", "TEACHER", "+91 98765 00010");
        const studentUser = await ensureUser("Rahul Kumar", "student@school.com", "password123", "STUDENT", "+91 98765 00100");
        const student9User = await ensureUser("Aman Verma", "student9@school.com", "password123", "STUDENT", "+91 98765 00125");
        const parentUser = await ensureUser("Rajesh Kumar", "parent@school.com", "password123", "PARENT", "+91 98765 00200");
        const parent9User = await ensureUser("Sanjay Verma", "parent9@school.com", "password123", "PARENT", "+91 98765 00225");

        // 3. Seed Teachers
        const defaultTeacherClasses = [
            { className: "Class 10", section: "A", subject: "Physics" },
            { className: "Class 9", section: "B", subject: "Science" },
            { className: "Class 12", section: "Science", subject: "Physics" },
            { className: "Class 11", section: "Commerce", subject: "Applied Science" },
            { className: "Class 7", section: "C", subject: "General Science" }
        ];
        const teachersSeed = [
            { employeeId: "TCH001", name: "Mr. Raj Kumar", email: "teacher@school.com", department: "Science", subjects: ["Physics", "Chemistry"], phone: "+91 98765 00010", userId: teacherUser._id, assignedClasses: defaultTeacherClasses, performanceRating: 5 },
            { employeeId: "TCH002", name: "Mr. Rajesh Sharma", email: "rajesh.sharma@school.com", department: "Mathematics", subjects: ["Pure Mathematics", "Statistics"], phone: "+91 98765 00011", assignedClasses: [{ className: "Class 10", section: "A", subject: "Mathematics" }, { className: "Class 5", section: "A", subject: "Mathematics" }], performanceRating: 5 },
            { employeeId: "TCH003", name: "Ms. Sunita Verma", email: "sunita.verma@school.com", department: "English", subjects: ["English Literature", "Grammar"], phone: "+91 98765 00012", assignedClasses: [{ className: "Class 10", section: "A", subject: "English" }, { className: "Class 2", section: "A", subject: "English" }], performanceRating: 4.8 },
            { employeeId: "TCH004", name: "Dr. Vikram Kumar", email: "vikram.kumar@school.com", department: "Physics", subjects: ["Physics (11-12)"], phone: "+91 98765 00013", performanceRating: 4.9 },
            { employeeId: "TCH005", name: "Mrs. Anita Verma", email: "anita.verma@school.com", department: "Biology", subjects: ["Biology", "EVS"], phone: "+91 98765 00014", performanceRating: 5 },
            { employeeId: "TCH006", name: "Mr. Vikram Joshi", email: "vikram.joshi@school.com", department: "Computer Science", subjects: ["Computer Science & AI", "Robotics"], phone: "+91 98765 00015", performanceRating: 4.9 }
        ];

        for (const t of teachersSeed) {
            let existing = await Teacher.findOne({ schoolId, employeeId: t.employeeId });
            if (!existing) {
                await Teacher.create({ schoolId, ...t, status: "ACTIVE" });
            } else if ((!existing.assignedClasses || existing.assignedClasses.length === 0) && t.assignedClasses?.length) {
                existing.assignedClasses = t.assignedClasses;
                await existing.save();
            }
        }

        // 4. Seed Students across Wings
        const studentsSeed = [
            { admissionNumber: "ADM00123", name: "Rahul Kumar", gender: "MALE", dateOfBirth: new Date("2011-05-15"), className: "Class 10", section: "A", fatherName: "Rajesh Kumar", motherName: "Suneeta Devi", phone: "+91 98765 00100", attendancePercentage: 94, userId: studentUser._id },
            { admissionNumber: "ADM00124", name: "Priya Sharma", gender: "FEMALE", dateOfBirth: new Date("2011-08-22"), className: "Class 10", section: "A", fatherName: "Anil Sharma", motherName: "Kavita Sharma", phone: "+91 98765 00101", attendancePercentage: 96 },
            { admissionNumber: "ADM00125", name: "Aman Verma", gender: "MALE", dateOfBirth: new Date("2012-02-11"), className: "Class 9", section: "B", fatherName: "Sanjay Verma", motherName: "Ritu Verma", phone: "+91 98765 00125", attendancePercentage: 68, userId: student9User._id },
            { admissionNumber: "ADM00126", name: "Diya Patel", gender: "FEMALE", dateOfBirth: new Date("2021-04-10"), className: "Playgroup", section: "B", fatherName: "Nitin Patel", motherName: "Bhavna Patel", phone: "+91 98765 00102", attendancePercentage: 92 },
            { admissionNumber: "ADM00127", name: "Aarav Sharma", gender: "MALE", dateOfBirth: new Date("2019-09-18"), className: "Class 2", section: "A", fatherName: "Mahesh Sharma", motherName: "Pooja Sharma", phone: "+91 98765 00103", attendancePercentage: 95 },
            { admissionNumber: "ADM00128", name: "Rohan Gupta", gender: "MALE", dateOfBirth: new Date("2016-11-05"), className: "Class 5", section: "A", fatherName: "Alok Gupta", motherName: "Neha Gupta", phone: "+91 98765 00104", attendancePercentage: 89 },
            { admissionNumber: "ADM00129", name: "Ananya Saxena", gender: "FEMALE", dateOfBirth: new Date("2013-03-25"), className: "Class 7", section: "C", fatherName: "Vivek Saxena", motherName: "Shalini Saxena", phone: "+91 98765 00105", attendancePercentage: 97 },
            { admissionNumber: "ADM00130", name: "Karan Johar", gender: "MALE", dateOfBirth: new Date("2009-07-14"), className: "Class 12", section: "Science", fatherName: "Yash Johar", motherName: "Hiroo Johar", phone: "+91 98765 00106", attendancePercentage: 91 },
            { admissionNumber: "ADM00131", name: "Tanya Roy", gender: "FEMALE", dateOfBirth: new Date("2010-10-30"), className: "Class 11", section: "Commerce", fatherName: "Debashis Roy", motherName: "Moushumi Roy", phone: "+91 98765 00107", attendancePercentage: 93 }
        ];

        const createdStudents = {};
        for (const s of studentsSeed) {
            let existing = await Student.findOne({ schoolId, admissionNumber: s.admissionNumber });
            if (!existing) {
                existing = await Student.create({ schoolId, ...s, status: "ACTIVE" });
            }
            createdStudents[s.admissionNumber] = existing;
        }

        // 5. Seed Parents & Link
        const rahulStudent = createdStudents["ADM00123"];
        let parentProfile = await Parent.findOne({ schoolId, phone: "+91 98765 00200" });
        if (!parentProfile && rahulStudent) {
            parentProfile = await Parent.create({
                schoolId,
                userId: parentUser._id,
                name: "Rajesh Kumar",
                phone: "+91 98765 00200",
                email: "parent@school.com",
                occupation: "Businessperson",
                children: [rahulStudent._id]
            });
        }

        const amanStudent = createdStudents["ADM00125"];
        let parent9Profile = await Parent.findOne({ schoolId, phone: "+91 98765 00225" });
        if (!parent9Profile && amanStudent) {
            parent9Profile = await Parent.create({
                schoolId,
                userId: parent9User._id,
                name: "Sanjay Verma",
                phone: "+91 98765 00225",
                email: "parent9@school.com",
                occupation: "Doctor",
                children: [amanStudent._id]
            });
        }

        // 6. Seed Fees & Payments
        await Payment.updateMany({ razorpayPaymentId: "" }, { $unset: { razorpayPaymentId: 1 } });
        if (rahulStudent) {
            let fee1 = await Fee.findOne({ schoolId, studentId: rahulStudent._id, title: "Term 1 Tuition + Lab Fee" });
            if (!fee1) {
                fee1 = await Fee.create({
                    schoolId,
                    studentId: rahulStudent._id,
                    title: "Term 1 Tuition + Lab Fee",
                    amount: 18500,
                    paidAmount: 18500,
                    dueDate: new Date("2026-07-10"),
                    status: "PAID"
                });
                await Payment.create({
                    schoolId,
                    studentId: rahulStudent._id,
                    feeId: fee1._id,
                    receiptNumber: "REC-2026-9021",
                    amount: 18500,
                    paymentMethod: "UPI",
                    transactionId: "UPI-IND-778899",
                    paymentDate: new Date(Date.now() - 10 * 60 * 1000)
                });
            }

            let fee2 = await Fee.findOne({ schoolId, studentId: rahulStudent._id, title: "Term 2 Tuition Fee" });
            if (!fee2) {
                fee2 = await Fee.create({
                    schoolId,
                    studentId: rahulStudent._id,
                    title: "Term 2 Tuition Fee",
                    amount: 18500,
                    paidAmount: 18500,
                    dueDate: new Date("2026-10-10"),
                    status: "PAID"
                });
                await Payment.create({
                    schoolId,
                    studentId: rahulStudent._id,
                    feeId: fee2._id,
                    receiptNumber: "REC-2026-9020",
                    amount: 18500,
                    paymentMethod: "CARD",
                    transactionId: "TXN-CARD-445566",
                    paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
                });
            }

            let fee3 = await Fee.findOne({ schoolId, studentId: rahulStudent._id, title: "Term 3 Tuition & Board Exam Fee" });
            if (!fee3) {
                await Fee.create({
                    schoolId,
                    studentId: rahulStudent._id,
                    title: "Term 3 Tuition & Board Exam Fee",
                    amount: 18500,
                    paidAmount: 0,
                    dueDate: new Date("2027-01-10"),
                    status: "UNPAID"
                });
            }
        }

        if (amanStudent) {
            let amanFee = await Fee.findOne({ schoolId, studentId: amanStudent._id, title: "Term 2 Tuition Fee" });
            if (!amanFee) {
                amanFee = await Fee.create({
                    schoolId,
                    studentId: amanStudent._id,
                    title: "Term 2 Tuition Fee",
                    amount: 16000,
                    paidAmount: 8000,
                    dueDate: new Date("2026-10-10"),
                    status: "PARTIALLY_PAID"
                });
                await Payment.create({
                    schoolId,
                    studentId: amanStudent._id,
                    feeId: amanFee._id,
                    receiptNumber: "REC-2026-9018",
                    amount: 8000,
                    paymentMethod: "UPI",
                    transactionId: "UPI-AMN-112233",
                    paymentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
                });
            }
        }

        // 7. Seed School Expenses
        const expensesSeed = [
            { title: "Monthly Teaching & Admin Staff Payroll", category: "SALARY", amount: 1450000, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), description: "Disbursed August salary to 48 teaching & non-teaching staff" },
            { title: "Campus Solar Power & Grid Electricity Utility", category: "UTILITY", amount: 85000, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), description: "Monthly power bill for Main Block and Smart Labs" },
            { title: "School Transport Fleet Diesel & GPS Maintenance", category: "TRANSPORT", amount: 120000, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), description: "Fuel refilling and quarterly fitness check for 12 school buses" },
            { title: "Robotics Lab AI Workstations & Sensors Kit", category: "MAINTENANCE", amount: 250000, date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), description: "Procurement of Arduino kits and robotics components for Class 9-10" },
            { title: "CBSE Curriculum Reference Library Books", category: "STATIONERY", amount: 45000, date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), description: "New arrivals for Senior Secondary library section" }
        ];

        for (const exp of expensesSeed) {
            let exists = await Expense.findOne({ schoolId, title: exp.title });
            if (!exists) {
                await Expense.create({ schoolId, ...exp });
            }
        }

        // 8. Seed Admissions Pipeline
        const admissionsSeed = [
            { applicationNumber: "ADM-APP-202601", studentName: "Aarav Gupta", parentName: "Rajesh Gupta", phone: "+91 98765 22001", interestedClass: "Class 9", status: "ENQUIRY", testScore: 82, interviewStatus: "PENDING" },
            { applicationNumber: "ADM-APP-202602", studentName: "Sana Sen", parentName: "Meenakshi Sen", phone: "+91 98765 22002", interestedClass: "Class 10", status: "APPLICATION", testScore: 88, interviewStatus: "PENDING" },
            { applicationNumber: "ADM-APP-202603", studentName: "Dia Malhotra", parentName: "Karan Malhotra", phone: "+91 98765 22003", interestedClass: "Class 11", status: "VERIFIED", testScore: 92, interviewStatus: "PASSED" },
            { applicationNumber: "ADM-APP-202604", studentName: "Ananya Nair", parentName: "Sunil Nair", phone: "+91 98765 22004", interestedClass: "Class 1", status: "CONFIRMED", testScore: 90, interviewStatus: "PASSED" },
            { applicationNumber: "ADM-APP-202605", studentName: "Rithvik Reddy", parentName: "Suresh Reddy", phone: "+91 98765 22005", interestedClass: "Class 6", status: "APPROVED", testScore: 85, interviewStatus: "PASSED" }
        ];

        for (const adm of admissionsSeed) {
            let exists = await Admission.findOne({ schoolId, applicationNumber: adm.applicationNumber });
            if (!exists) {
                await Admission.create({ schoolId, ...adm });
            }
        }

        // 9. Seed Leave Requests
        const leavesSeed = [
            {
                applicantType: "TEACHER",
                teacherName: "Mr. Ajay Malhotra",
                department: "Chemistry (11-12)",
                leaveType: "Medical Leave",
                startDate: new Date("2026-10-14"),
                endDate: new Date("2026-10-15"),
                durationDays: 2,
                reason: "Prescribed 2 days bed rest for viral throat infection",
                status: "PENDING",
                contactPhone: "+91 98765 11005"
            },
            {
                applicantType: "TEACHER",
                teacherName: "Ms. Neha Sinha",
                department: "Social Studies",
                leaveType: "Casual Leave",
                startDate: new Date("2026-10-16"),
                endDate: new Date("2026-10-16"),
                durationDays: 1,
                reason: "Family function in hometown",
                status: "PENDING",
                contactPhone: "+91 98765 11006"
            },
            {
                applicantType: "STUDENT",
                studentName: "Rahul Kumar",
                admissionNo: "ADM00123",
                classSection: "Class 10-A",
                leaveType: "Sick Leave",
                startDate: new Date("2026-08-24"),
                endDate: new Date("2026-08-25"),
                durationDays: 2,
                reason: "High seasonal fever prescribed bed rest by Dr. Verma",
                status: "PENDING",
                contactPhone: "+91 98765 00100"
            },
            {
                applicantType: "STUDENT",
                studentName: "Pooja Hegde",
                admissionNo: "ADM00126",
                classSection: "Class 10-B",
                leaveType: "Sick Leave",
                startDate: new Date("2026-08-20"),
                endDate: new Date("2026-08-20"),
                durationDays: 1,
                reason: "Dental checkup and wisdom tooth treatment",
                status: "APPROVED",
                approvedBy: "Mrs. Shanti Sharma (Principal)",
                approvedOn: new Date("2026-08-19"),
                contactPhone: "+91 98765 00102"
            }
        ];

        for (const lv of leavesSeed) {
            let exists = await LeaveRequest.findOne({ schoolId, studentName: lv.studentName, teacherName: lv.teacherName, reason: lv.reason });
            if (!exists) {
                await LeaveRequest.create({ schoolId, ...lv });
            }
        }

        // 10. Seed Exams & Results
        let examTerm1 = await Exam.findOne({ schoolId, name: "Term 1 (Jul)" });
        if (!examTerm1) {
            examTerm1 = await Exam.create({
                schoolId,
                name: "Term 1 (Jul)",
                type: "MIDTERM",
                startDate: new Date("2026-07-15"),
                endDate: new Date("2026-07-28")
            });
        }

        let examMidTerm = await Exam.findOne({ schoolId, name: "Mid-Term (Oct)" });
        if (!examMidTerm) {
            examMidTerm = await Exam.create({
                schoolId,
                name: "Mid-Term (Oct)",
                type: "MIDTERM",
                startDate: new Date("2026-10-10"),
                endDate: new Date("2026-10-24")
            });
        }

        if (rahulStudent && examTerm1) {
            const resultsData = [
                { subject: "Mathematics", marksObtained: 94, maximumMarks: 100 },
                { subject: "Physics", marksObtained: 92, maximumMarks: 100 },
                { subject: "Chemistry", marksObtained: 89, maximumMarks: 100 },
                { subject: "English Literature", marksObtained: 91, maximumMarks: 100 },
                { subject: "Computer Science", marksObtained: 98, maximumMarks: 100 }
            ];
            for (const r of resultsData) {
                let resExists = await Result.findOne({ schoolId, studentId: rahulStudent._id, examId: examTerm1._id, subject: r.subject });
                if (!resExists) {
                    await Result.create({ schoolId, studentId: rahulStudent._id, examId: examTerm1._id, ...r });
                }
            }
        }

        // 11. Seed Campus Notices
        const noticesSeed = [
            {
                title: "Heavy Rain Red Alert: Campus Physical Closure Tomorrow",
                content: "As per the Disaster Management Authority directive regarding torrential rain forecasts, the school campus will remain physically closed on Monday. Live online classes will be conducted as per regular timetable.",
                audience: "ALL",
                priority: "CRITICAL"
            },
            {
                title: "Mandatory Term-1 Syllabus & Marks Submission Due Date",
                content: "All teaching staff across Middle, Secondary, and Senior Secondary wings must submit their final Term-1 internal assessment marks and syllabus logs before 20th October, 5:00 PM.",
                audience: "TEACHERS",
                priority: "WARNING"
            },
            {
                title: "Smart Classroom Robotics & AI Lab Upgrades Completed",
                content: "We have successfully installed new AI-enabled workstations and smart projection units across Class 9-B and 10-A rooms for interactive coding simulations.",
                audience: "ALL",
                priority: "INFO"
            },
            {
                title: "Bus Route 04 Sector 9 Diversion Notification",
                content: "Due to ongoing municipal road pipeline repairs, Bus Route 04 will pick up and drop students from Gate 2 Main Chowk instead of Pocket 1 for the next 48 hours.",
                audience: "PARENTS",
                priority: "WARNING"
            }
        ];

        for (const notif of noticesSeed) {
            let exists = await Notice.findOne({ schoolId, title: notif.title });
            if (!exists) {
                await Notice.create({ schoolId, ...notif });
            }
        }

        // 12. Seed SaaS Subscription Plans
        const plansSeed = [
            {
                name: "Free Trial",
                slug: "FREE",
                description: "Essential foundational tools for small schools and trial evaluation",
                priceMonthly: 0,
                priceYearly: 0,
                currency: "INR",
                maxStudents: 100,
                maxTeachers: 15,
                maxStorageGB: 5,
                features: [
                    "Student Information System",
                    "Basic Attendance Tracking",
                    "Teacher Directory",
                    "Report Cards & Exams",
                    "Notice Board"
                ],
                isPopular: false,
                isActive: true
            },
            {
                name: "Growth Standard",
                slug: "STANDARD",
                description: "Full-featured suite designed for growing schools with comprehensive workflows",
                priceMonthly: 4999,
                priceYearly: 49999,
                currency: "INR",
                maxStudents: 750,
                maxTeachers: 60,
                maxStorageGB: 25,
                features: [
                    "All Free Trial Features",
                    "Fee Management & Online Receipts",
                    "Admissions & Enquiry Pipeline",
                    "Parent & Student Portal Access",
                    "Library Management",
                    "SMS & Email Notifications",
                    "Financial Reports & Expense Tracking"
                ],
                isPopular: true,
                isActive: true
            },
            {
                name: "Enterprise Premium",
                slug: "PREMIUM",
                description: "Ultimate institutional power with unlimited capacity and dedicated infrastructure",
                priceMonthly: 9999,
                priceYearly: 99999,
                currency: "INR",
                maxStudents: 3000,
                maxTeachers: 200,
                maxStorageGB: 100,
                features: [
                    "All Standard Features",
                    "Unlimited Students & Staff",
                    "Real-Time Transport GPS Tracking",
                    "Custom Subdomain & White-Label Theme",
                    "Online Payment Gateway Integration",
                    "ID Card & Bulk Certificate Generator",
                    "Audit Logs & Advanced Security Matrix",
                    "Dedicated 24/7 Priority Support"
                ],
                isPopular: false,
                isActive: true
            }
        ];

        for (const plan of plansSeed) {
            let exists = await Plan.findOne({ slug: plan.slug });
            if (!exists) {
                await Plan.create(plan);
            }
        }

        // 13. Seed Platform Setting
        let platformSetting = await PlatformSetting.findOne({ key: "GLOBAL_CONFIG" });
        if (!platformSetting) {
            await PlatformSetting.create({
                key: "GLOBAL_CONFIG",
                platformName: "Nexora SaaS School ERP",
                supportEmail: "support@nexoratech.com",
                supportPhone: "+91 99999 88888",
                broadcastAnnouncement: {
                    active: true,
                    title: "System Update v2.4 Live",
                    message: "New automated fee receipt and bulk ID card features are now available to all schools.",
                    type: "INFO",
                    updatedAt: new Date()
                }
            });
        }

        // 14. Seed Subscription Invoices
        if (school) {
            let inv1 = await SubscriptionInvoice.findOne({ invoiceNumber: "INV-2026-001" });
            if (!inv1) {
                await SubscriptionInvoice.create({
                    invoiceNumber: "INV-2026-001",
                    schoolId: school._id,
                    schoolName: school.name,
                    plan: "Enterprise Premium",
                    amount: 99999,
                    currency: "INR",
                    billingCycle: "YEARLY",
                    status: "PAID",
                    paymentMethod: "UPI",
                    transactionId: "UPI-SaaS-990088",
                    periodStart: new Date("2026-01-01"),
                    periodEnd: new Date("2026-12-31"),
                    notes: "Annual renewal for Enterprise Premium tier"
                });
            }

            let inv2 = await SubscriptionInvoice.findOne({ invoiceNumber: "INV-2025-045" });
            if (!inv2) {
                await SubscriptionInvoice.create({
                    invoiceNumber: "INV-2025-045",
                    schoolId: school._id,
                    schoolName: school.name,
                    plan: "Growth Standard",
                    amount: 49999,
                    currency: "INR",
                    billingCycle: "YEARLY",
                    status: "PAID",
                    paymentMethod: "BANK_TRANSFER",
                    transactionId: "NEFT-HDFC-112233",
                    periodStart: new Date("2025-01-01"),
                    periodEnd: new Date("2025-12-31"),
                    notes: "Initial annual standard setup"
                });
            }
        }

        // 15. Seed Baseline Audit Journal Logs if empty
        if (schoolId) {
            const auditCount = await AuditLog.countDocuments({ schoolId });
            if (auditCount === 0) {
                const directorUser = await User.findOne({ schoolId, role: "DIRECTOR" }).select("_id name role");
                const principalUser = await User.findOne({ schoolId, role: "PRINCIPAL" }).select("_id name role");
                const teacherUser = await User.findOne({ schoolId, role: "TEACHER" }).select("_id name role");
                const actorDefault = directorUser || principalUser;
                if (actorDefault) {
                    const seedEvents = [
                        {
                            userId: actorDefault._id,
                            actorName: actorDefault.name,
                            actorRole: actorDefault.role,
                            actionEvent: "Initialized Academic Session 2026-27 & grading configuration",
                            ipAddress: "127.0.0.1"
                        },
                        {
                            userId: (principalUser || actorDefault)._id,
                            actorName: (principalUser || actorDefault).name,
                            actorRole: (principalUser || actorDefault).role,
                            actionEvent: "Verified Term 1 examination schedule & CBSE report card scale",
                            ipAddress: "127.0.0.1"
                        },
                        {
                            userId: actorDefault._id,
                            actorName: actorDefault.name,
                            actorRole: actorDefault.role,
                            actionEvent: "Enabled online Razorpay & UPI fee collection ledger",
                            ipAddress: "127.0.0.1"
                        },
                        {
                            userId: (teacherUser || actorDefault)._id,
                            actorName: (teacherUser || actorDefault).name,
                            actorRole: (teacherUser || actorDefault).role,
                            actionEvent: "Published daily class attendance & homework assignments",
                            ipAddress: "127.0.0.1"
                        },
                        {
                            userId: actorDefault._id,
                            actorName: actorDefault.name,
                            actorRole: actorDefault.role,
                            actionEvent: "Audited staff role permissions and parent portal sync",
                            ipAddress: "127.0.0.1"
                        }
                    ];
                    await AuditLog.insertMany(seedEvents.map((e) => ({ schoolId, ...e })));
                }
            }
        }

        // 16. Seed Sample Certificates for Student & Management Demos
        if (schoolId && rahulStudent) {
            const certCount = await Certificate.countDocuments({ schoolId });
            if (certCount === 0) {
                const directorUser = await User.findOne({ schoolId, role: "DIRECTOR" }).select("_id name");
                const requesterId = rahulStudent.userId || directorUser?._id;
                if (requesterId) {
                    await Certificate.insertMany([
                        {
                            schoolId,
                            studentId: rahulStudent._id,
                            requestedBy: requesterId,
                            certificateNumber: "CERT-2026-0001-ABC",
                            type: "BONAFIDE",
                            purpose: "Passport & National Scholarship verification",
                            urgent: false,
                            status: "ISSUED",
                            remarks: "Verified by Registrar Office",
                            issuedBy: directorUser?.name || "Principal Office",
                            issuedAt: new Date("2026-08-18")
                        },
                        {
                            schoolId,
                            studentId: rahulStudent._id,
                            requestedBy: requesterId,
                            type: "CHARACTER",
                            purpose: "Inter-School Olympiad registration",
                            urgent: true,
                            status: "PENDING",
                            remarks: ""
                        }
                    ]);
                }
            }
        }

        console.log("Database seeding completed successfully with rich interconnected data!");
    } catch (error) {
        console.error("Error during database seeding:", error);
    }
};

