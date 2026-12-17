// Centralized Store for Report Cards & School Branding
// Synchronizes Director / Admin changes with Student, Parent, Performance, and Dashboard views

export interface SubjectRow {
    name: string;
    code?: string;
    term1Assignment: number; // Oral / Assignment (out of 20)
    term1Exam: number;       // Half Yearly Exam (out of 80)
    term2Assignment: number; // Note Book / Project (out of 20)
    term2Exam: number;       // Annual Exam (out of 80)
    maxMarks: number;
}

export interface StudentRecord {
    id: string;
    name: string;
    admissionNo: string;
    rollNo: string;
    classId: string;
    className: string;
    section: string;
    dob: string;
    fatherName: string;
    motherName: string;
    attendance: number;
    totalWorkingDays: number;
    promotedTo: string;
    teacherRemarks: string;
    subjects: SubjectRow[];
    coScholastic: {
        workEducation: string;
        artEducation: string;
        physicalEducation: string;
        discipline: string;
        socialSkills: string;
    };
}

export interface SchoolBranding {
    schoolName: string;
    schoolAffiliation: string;
    schoolAddress: string;
    academicSession: string;
    customLogo: string | null;
    teacherSignLabel: string;
    customTeacherSign: string | null;
    principalSignLabel: string;
    customPrincipalSign: string | null;
    selectedTemplate: "convent" | "board" | "progressive";
}

export const SCHOOL_CLASSES = [
    { id: "playgroup", name: "Playgroup", group: "early" },
    { id: "nursery", name: "Nursery", group: "early" },
    { id: "lkg", name: "L.K.G.", group: "early" },
    { id: "ukg", name: "U.K.G.", group: "early" },
    { id: "class_1", name: "Class 1", group: "primary" },
    { id: "class_2", name: "Class 2", group: "primary" },
    { id: "class_3", name: "Class 3", group: "primary" },
    { id: "class_4", name: "Class 4", group: "primary" },
    { id: "class_5", name: "Class 5", group: "primary" },
    { id: "class_6", name: "Class 6", group: "middle" },
    { id: "class_7", name: "Class 7", group: "middle" },
    { id: "class_8", name: "Class 8", group: "middle" },
    { id: "class_9", name: "Class 9", group: "secondary" },
    { id: "class_10", name: "Class 10", group: "secondary" },
    { id: "class_11", name: "Class 11 (Science/Comm/Arts)", group: "senior" },
    { id: "class_12", name: "Class 12 (Science/Comm/Arts)", group: "senior" }
];

export const GET_TIER_SUBJECTS = (classId: string): SubjectRow[] => {
    if (["playgroup", "nursery", "lkg", "ukg"].includes(classId)) {
        return [
            { name: "English Phonics & Rhymes", code: "ENG-01", term1Assignment: 18, term1Exam: 74, term2Assignment: 19, term2Exam: 76, maxMarks: 100 },
            { name: "Number Concepts & Counting", code: "MTH-01", term1Assignment: 19, term1Exam: 76, term2Assignment: 20, term2Exam: 78, maxMarks: 100 },
            { name: "General Conversation & EVS", code: "EVS-01", term1Assignment: 17, term1Exam: 72, term2Assignment: 18, term2Exam: 75, maxMarks: 100 },
            { name: "Art, Craft & Colouring", code: "ART-01", term1Assignment: 20, term1Exam: 78, term2Assignment: 20, term2Exam: 80, maxMarks: 100 },
            { name: "Physical Motor Skills", code: "PHY-01", term1Assignment: 19, term1Exam: 75, term2Assignment: 19, term2Exam: 77, maxMarks: 100 }
        ];
    } else if (["class_1", "class_2", "class_3", "class_4", "class_5"].includes(classId)) {
        return [
            { name: "English (Lang & Lit)", code: "101", term1Assignment: 18, term1Exam: 72, term2Assignment: 19, term2Exam: 75, maxMarks: 100 },
            { name: "Hindi (हिंदी)", code: "002", term1Assignment: 17, term1Exam: 70, term2Assignment: 18, term2Exam: 72, maxMarks: 100 },
            { name: "Mathematics", code: "041", term1Assignment: 19, term1Exam: 76, term2Assignment: 20, term2Exam: 78, maxMarks: 100 },
            { name: "Environmental Studies (EVS)", code: "080", term1Assignment: 18, term1Exam: 74, term2Assignment: 19, term2Exam: 76, maxMarks: 100 },
            { name: "Computer Science", code: "165", term1Assignment: 19, term1Exam: 75, term2Assignment: 20, term2Exam: 77, maxMarks: 100 },
            { name: "General Knowledge & Art", code: "502", term1Assignment: 18, term1Exam: 73, term2Assignment: 19, term2Exam: 74, maxMarks: 100 }
        ];
    } else if (["class_6", "class_7", "class_8", "class_9", "class_10"].includes(classId)) {
        return [
            { name: "English Language & Literature", code: "184", term1Assignment: 19, term1Exam: 76, term2Assignment: 19, term2Exam: 76, maxMarks: 100 },
            { name: "Hindi Course - A (हिंदी)", code: "085", term1Assignment: 18, term1Exam: 76, term2Assignment: 18, term2Exam: 76, maxMarks: 100 },
            { name: "Mathematics (Standard)", code: "041", term1Assignment: 18, term1Exam: 74, term2Assignment: 18, term2Exam: 74, maxMarks: 100 },
            { name: "Science (Physics, Chem, Bio)", code: "086", term1Assignment: 18, term1Exam: 70, term2Assignment: 18, term2Exam: 70, maxMarks: 100 },
            { name: "Social Science (Hist/Civ/Geo)", code: "087", term1Assignment: 18, term1Exam: 72, term2Assignment: 18, term2Exam: 72, maxMarks: 100 },
            { name: "Computer Applications & AI", code: "165", term1Assignment: 38, term1Exam: 60, term2Assignment: 38, term2Exam: 60, maxMarks: 100 }
        ];
    } else {
        // Senior Secondary 11-12
        return [
            { name: "English Core", code: "301", term1Assignment: 19, term1Exam: 72, term2Assignment: 19, term2Exam: 74, maxMarks: 100 },
            { name: "Physics / Accountancy", code: "042", term1Assignment: 18, term1Exam: 68, term2Assignment: 19, term2Exam: 71, maxMarks: 100 },
            { name: "Chemistry / Business Studies", code: "043", term1Assignment: 18, term1Exam: 70, term2Assignment: 19, term2Exam: 73, maxMarks: 100 },
            { name: "Mathematics / Economics", code: "041", term1Assignment: 19, term1Exam: 74, term2Assignment: 20, term2Exam: 76, maxMarks: 100 },
            { name: "Computer Science / Physical Edu", code: "083", term1Assignment: 20, term1Exam: 77, term2Assignment: 20, term2Exam: 79, maxMarks: 100 }
        ];
    }
};

export const DEFAULT_STUDENTS: StudentRecord[] = [
    {
        id: "st_1",
        name: "RAHUL KUMAR",
        admissionNo: "ADM202601",
        rollNo: "12",
        classId: "class_10",
        className: "Class 10",
        section: "A",
        dob: "15/08/2010",
        fatherName: "Mr. Rajesh Kumar",
        motherName: "Mrs. Sunita Kumar",
        attendance: 95.4,
        totalWorkingDays: 195,
        promotedTo: "Class 11 (Science Wing)",
        teacherRemarks: "Outstanding academic performance! Rahul demonstrates exemplary conceptual clarity, high discipline, and leadership qualities.",
        subjects: [
            { name: "English Language & Literature", code: "184", term1Assignment: 19, term1Exam: 76, term2Assignment: 19, term2Exam: 76, maxMarks: 100 },
            { name: "Hindi Course - A", code: "085", term1Assignment: 18, term1Exam: 76, term2Assignment: 18, term2Exam: 76, maxMarks: 100 },
            { name: "Mathematics (Standard)", code: "041", term1Assignment: 18, term1Exam: 74, term2Assignment: 18, term2Exam: 74, maxMarks: 100 },
            { name: "Science (Physics, Chem, Bio)", code: "086", term1Assignment: 18, term1Exam: 70, term2Assignment: 18, term2Exam: 70, maxMarks: 100 },
            { name: "Social Science (Hist, Civ, Geo)", code: "087", term1Assignment: 18, term1Exam: 72, term2Assignment: 18, term2Exam: 72, maxMarks: 100 },
            { name: "Computer Applications & AI", code: "165", term1Assignment: 38, term1Exam: 60, term2Assignment: 38, term2Exam: 60, maxMarks: 100 }
        ],
        coScholastic: {
            workEducation: "A+",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A+",
            socialSkills: "A"
        }
    },
    {
        id: "st_2",
        name: "AMAN VERMA",
        admissionNo: "ADM202603",
        rollNo: "03",
        classId: "class_9",
        className: "Class 9",
        section: "B",
        dob: "04/11/2011",
        fatherName: "Mr. Sanjay Verma",
        motherName: "Mrs. Rekha Verma",
        attendance: 68.2,
        totalWorkingDays: 195,
        promotedTo: "Class 10 (Secondary Wing)",
        teacherRemarks: "Shows keen curiosity in practical sessions. Needs sustained focus in Mathematics and regular attendance.",
        subjects: [
            { name: "English Language & Literature", code: "184", term1Assignment: 12, term1Exam: 46, term2Assignment: 14, term2Exam: 44, maxMarks: 100 },
            { name: "Hindi Course - A", code: "085", term1Assignment: 10, term1Exam: 40, term2Assignment: 12, term2Exam: 38, maxMarks: 100 },
            { name: "Mathematics (Standard)", code: "041", term1Assignment: 9, term1Exam: 36, term2Assignment: 11, term2Exam: 34, maxMarks: 100 },
            { name: "Science (Physics, Chem, Bio)", code: "086", term1Assignment: 11, term1Exam: 41, term2Assignment: 13, term2Exam: 39, maxMarks: 100 },
            { name: "Social Science (Hist, Civ, Geo)", code: "087", term1Assignment: 10, term1Exam: 38, term2Assignment: 12, term2Exam: 36, maxMarks: 100 },
            { name: "Computer Applications & AI", code: "165", term1Assignment: 24, term1Exam: 32, term2Assignment: 26, term2Exam: 30, maxMarks: 100 }
        ],
        coScholastic: {
            workEducation: "B+",
            artEducation: "A",
            physicalEducation: "A",
            discipline: "B+",
            socialSkills: "A"
        }
    },
    {
        id: "st_3",
        name: "AARAV SHARMA",
        admissionNo: "SCH-2026-1042",
        rollNo: "18",
        classId: "class_10",
        className: "Class 10",
        section: "A",
        dob: "14/05/2011",
        fatherName: "Mr. Rajesh Sharma",
        motherName: "Mrs. Sunita Sharma",
        attendance: 96,
        totalWorkingDays: 220,
        promotedTo: "Class XI (Science Stream)",
        teacherRemarks: "Outstanding performance! Aarav demonstrates exemplary conceptual clarity and high discipline.",
        subjects: GET_TIER_SUBJECTS("class_10"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A+",
            socialSkills: "A"
        }
    },
    {
        id: "st_4",
        name: "ANANYA VERMA",
        admissionNo: "SCH-2026-0914",
        rollNo: "07",
        classId: "nursery",
        className: "Nursery",
        section: "B",
        dob: "20/09/2022",
        fatherName: "Mr. Sanjay Verma",
        motherName: "Mrs. Neha Verma",
        attendance: 94,
        totalWorkingDays: 190,
        promotedTo: "L.K.G. (KG-1)",
        teacherRemarks: "Ananya is a delightful, joyful, and creative child with wonderful communication and rhyming enthusiasm.",
        subjects: GET_TIER_SUBJECTS("nursery"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A+",
            physicalEducation: "A",
            discipline: "A+",
            socialSkills: "A+"
        }
    },
    {
        id: "st_5",
        name: "ROHAN GUPTA",
        admissionNo: "SCH-2026-0684",
        rollNo: "22",
        classId: "class_5",
        className: "Class 5",
        section: "C",
        dob: "11/02/2015",
        fatherName: "Mr. Manoj Gupta",
        motherName: "Mrs. Rekha Gupta",
        attendance: 91,
        totalWorkingDays: 215,
        promotedTo: "Class 6 (Middle Wing)",
        teacherRemarks: "Good academic outcomes. Demonstrates excellent analytical skills in Mathematics and active interest in EVS projects.",
        subjects: GET_TIER_SUBJECTS("class_5"),
        coScholastic: {
            workEducation: "A",
            artEducation: "B+",
            physicalEducation: "A",
            discipline: "A",
            socialSkills: "A"
        }
    },
    {
        id: "st_6",
        name: "DIYA PATEL",
        admissionNo: "ADM00126",
        rollNo: "04",
        classId: "playgroup",
        className: "Playgroup",
        section: "B",
        dob: "10/04/2021",
        fatherName: "Mr. Nitin Patel",
        motherName: "Mrs. Bhavna Patel",
        attendance: 92,
        totalWorkingDays: 180,
        promotedTo: "Nursery",
        teacherRemarks: "Diya is highly expressive, loves group activities, story sessions, and rhymes.",
        subjects: GET_TIER_SUBJECTS("playgroup"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A+",
            physicalEducation: "A",
            discipline: "A+",
            socialSkills: "A+"
        }
    },
    {
        id: "st_7",
        name: "VIVAAN MEHRA",
        admissionNo: "ADM00132",
        rollNo: "15",
        classId: "class_1",
        className: "Class 1",
        section: "A",
        dob: "12/06/2019",
        fatherName: "Mr. Rajesh Mehra",
        motherName: "Mrs. Preeti Mehra",
        attendance: 95,
        totalWorkingDays: 200,
        promotedTo: "Class 2",
        teacherRemarks: "Very sharp reading fluency, enthusiastic in mathematics puzzles and sports.",
        subjects: GET_TIER_SUBJECTS("class_1"),
        coScholastic: {
            workEducation: "A",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A",
            socialSkills: "A"
        }
    },
    {
        id: "st_8",
        name: "AARAV SHARMA",
        admissionNo: "ADM00127",
        rollNo: "09",
        classId: "class_2",
        className: "Class 2",
        section: "A",
        dob: "18/09/2019",
        fatherName: "Mr. Mahesh Sharma",
        motherName: "Mrs. Pooja Sharma",
        attendance: 95,
        totalWorkingDays: 205,
        promotedTo: "Class 3",
        teacherRemarks: "Consistently performs with high curiosity and active participation in class dialogues.",
        subjects: GET_TIER_SUBJECTS("class_2"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A",
            socialSkills: "A+"
        }
    },
    {
        id: "st_9",
        name: "ANANYA SAXENA",
        admissionNo: "ADM00129",
        rollNo: "11",
        classId: "class_7",
        className: "Class 7",
        section: "C",
        dob: "25/03/2013",
        fatherName: "Mr. Vivek Saxena",
        motherName: "Mrs. Shalini Saxena",
        attendance: 97,
        totalWorkingDays: 218,
        promotedTo: "Class 8",
        teacherRemarks: "Distinction standard. Excellent leadership qualities as Middle School Prefect.",
        subjects: GET_TIER_SUBJECTS("class_7"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A+",
            physicalEducation: "A",
            discipline: "A+",
            socialSkills: "A+"
        }
    },
    {
        id: "st_10",
        name: "TANYA ROY",
        admissionNo: "ADM00131",
        rollNo: "14",
        classId: "class_11",
        className: "Class 11",
        section: "Commerce",
        dob: "30/10/2010",
        fatherName: "Mr. Debashis Roy",
        motherName: "Mrs. Moushumi Roy",
        attendance: 93,
        totalWorkingDays: 215,
        promotedTo: "Class 12",
        teacherRemarks: "Strong acumen in Accountancy and Business Economics with consistent submissions.",
        subjects: GET_TIER_SUBJECTS("class_11"),
        coScholastic: {
            workEducation: "A",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A",
            socialSkills: "A"
        }
    },
    {
        id: "st_11",
        name: "KARAN JOHAR",
        admissionNo: "ADM00130",
        rollNo: "02",
        classId: "class_12",
        className: "Class 12",
        section: "Science",
        dob: "14/07/2009",
        fatherName: "Mr. Yash Johar",
        motherName: "Mrs. Hiroo Johar",
        attendance: 91,
        totalWorkingDays: 220,
        promotedTo: "Senior Secondary Graduate",
        teacherRemarks: "Exemplary performance in Physics and Computer Science projects. Ready for CBSE Board exams.",
        subjects: GET_TIER_SUBJECTS("class_12"),
        coScholastic: {
            workEducation: "A+",
            artEducation: "A",
            physicalEducation: "A+",
            discipline: "A+",
            socialSkills: "A+"
        }
    }
];

export const DEFAULT_BRANDING: SchoolBranding = {
    schoolName: "",
    schoolAffiliation: "",
    schoolAddress: "",
    academicSession: `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
    customLogo: null,
    teacherSignLabel: "Class Teacher's Signature",
    customTeacherSign: null,
    principalSignLabel: "Principal / Director's Signature",
    customPrincipalSign: null,
    selectedTemplate: "convent"
};

const getTenantKeySuffix = () => {
    const sub = typeof window !== "undefined" ? (localStorage.getItem("tenantSubdomain") || "default") : "default";
    return `_${sub.toLowerCase()}`;
};

const STORAGE_KEY_STUDENTS = "nexora_student_report_cards";
const STORAGE_KEY_BRANDING = "nexora_school_branding";
const UPDATE_EVENT_NAME = "nexora_report_cards_updated";

export function getStoredReportCards(): StudentRecord[] {
    try {
        const raw = localStorage.getItem(`${STORAGE_KEY_STUDENTS}${getTenantKeySuffix()}`);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (e) {
        console.warn("Failed to load stored report cards:", e);
    }
    return [];
}

export function saveStoredReportCards(students: StudentRecord[]): void {
    try {
        localStorage.setItem(`${STORAGE_KEY_STUDENTS}${getTenantKeySuffix()}`, JSON.stringify(students));
        window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME, { detail: { type: "students", data: students } }));
    } catch (e) {
        console.error("Failed to save report cards:", e);
    }
}

export function getStoredBranding(fallbackSchoolName?: string): SchoolBranding {
    try {
        const raw = localStorage.getItem(`${STORAGE_KEY_BRANDING}${getTenantKeySuffix()}`);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                ...DEFAULT_BRANDING,
                ...parsed,
                schoolName: parsed.schoolName || fallbackSchoolName || ""
            };
        }
    } catch (e) {
        console.warn("Failed to load school branding:", e);
    }
    return {
        ...DEFAULT_BRANDING,
        schoolName: fallbackSchoolName || ""
    };
}

export function saveStoredBranding(branding: Partial<SchoolBranding>): void {
    try {
        const current = getStoredBranding();
        const updated = { ...current, ...branding };
        localStorage.setItem(`${STORAGE_KEY_BRANDING}${getTenantKeySuffix()}`, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME, { detail: { type: "branding", data: updated } }));
    } catch (e) {
        console.error("Failed to save branding:", e);
    }
}

export function getStudentReportCard(identifier: string): StudentRecord {
    const students = getStoredReportCards();
    const cleanId = (identifier || "").toLowerCase().trim();

    const byId = students.find(s => s.id.toLowerCase() === cleanId);
    if (byId) return byId;

    const byAdm = students.find(s => s.admissionNo.toLowerCase() === cleanId);
    if (byAdm) return byAdm;

    const byName = students.find(s => s.name.toLowerCase().includes(cleanId) || cleanId.includes(s.name.toLowerCase()));
    if (byName) return byName;

    return {
        id: cleanId || "pending",
        name: identifier || "Student",
        admissionNo: "",
        rollNo: "",
        classId: "",
        className: "",
        section: "",
        dob: "",
        fatherName: "",
        motherName: "",
        attendance: 0,
        totalWorkingDays: 0,
        promotedTo: "",
        teacherRemarks: "",
        subjects: [],
        coScholastic: {
            workEducation: "-",
            artEducation: "-",
            physicalEducation: "-",
            discipline: "-",
            socialSkills: "-"
        }
    };
}

export function subscribeToReportCardUpdates(callback: () => void): () => void {
    const handler = () => callback();
    window.addEventListener(UPDATE_EVENT_NAME, handler);
    window.addEventListener("storage", handler);
    return () => {
        window.removeEventListener(UPDATE_EVENT_NAME, handler);
        window.removeEventListener("storage", handler);
    };
}
