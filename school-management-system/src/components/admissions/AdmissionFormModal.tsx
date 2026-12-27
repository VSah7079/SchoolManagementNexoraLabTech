import { useState } from "react";
import { Upload, X, User, ShieldCheck, FileCheck2, Loader2, Camera } from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

export interface AdmissionFormSubmitResult {
    studentName: string;
}

interface AdmissionFormModalProps {
    isOpen: boolean;
    defaultStatus?: "ENQUIRY" | "APPLICATION";
    grades: string[];
    onClose: () => void;
    onSaved: () => void;
}

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/v1").replace(/\/api\/v1\/?$/, "");

const resolveUploadPreviewUrl = (url?: string) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
};

const AdmissionFormModal = ({
    isOpen,
    defaultStatus = "APPLICATION",
    grades,
    onClose,
    onSaved,
}: AdmissionFormModalProps) => {
    const [studentName, setStudentName] = useState("");
    const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">("MALE");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [bloodGroup, setBloodGroup] = useState("");
    const [category, setCategory] = useState("GENERAL");
    const [interestedClass, setInterestedClass] = useState(grades[0] || "Class 1");
    const [previousSchool, setPreviousSchool] = useState("");
    const [aadharNumber, setAadharNumber] = useState("");

    const [parentName, setParentName] = useState("");
    const [motherName, setMotherName] = useState("");
    const [guardianName, setGuardianName] = useState("");
    const [guardianRelation, setGuardianRelation] = useState("Father");
    const [guardianOccupation, setGuardianOccupation] = useState("");
    const [guardianAadharNumber, setGuardianAadharNumber] = useState("");
    const [phone, setPhone] = useState("");
    const [alternatePhone, setAlternatePhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [pinCode, setPinCode] = useState("");
    const [testScore, setTestScore] = useState("");
    const [status, setStatus] = useState<"ENQUIRY" | "APPLICATION">(defaultStatus);
    const [notes, setNotes] = useState("");

    const [studentPhotoUrl, setStudentPhotoUrl] = useState("");
    const [studentAadharUrl, setStudentAadharUrl] = useState("");
    const [guardianAadharUrl, setGuardianAadharUrl] = useState("");
    const [uploadingField, setUploadingField] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleFileUpload = async (
        file: File | undefined,
        field: "studentPhotoUrl" | "studentAadharUrl" | "guardianAadharUrl"
    ) => {
        if (!file) return;
        setUploadingField(field);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const res = await api.post<{ data: { url?: string; fullUrl?: string } }>("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            const uploadedUrl = res.data?.data?.url || res.data?.data?.fullUrl || "";
            if (!uploadedUrl) throw new Error("Upload URL missing");
            if (field === "studentPhotoUrl") setStudentPhotoUrl(uploadedUrl);
            if (field === "studentAadharUrl") setStudentAadharUrl(uploadedUrl);
            if (field === "guardianAadharUrl") setGuardianAadharUrl(uploadedUrl);
            toast.success("Document uploaded successfully");
        } catch {
            toast.error("Failed to upload file. Max 10MB (JPG, PNG, PDF).");
        } finally {
            setUploadingField(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (studentName.trim().length < 2 || parentName.trim().length < 2 || phone.trim().length < 10) {
            toast.error("Student name, parent name, and valid phone (min 10 digits) are required.");
            return;
        }
        const cleanStudentAadhar = aadharNumber.replace(/\s+/g, "");
        if (cleanStudentAadhar && !/^\d{12}$/.test(cleanStudentAadhar)) {
            toast.error("Student Aadhar number must be exactly 12 digits.");
            return;
        }
        const cleanGuardianAadhar = guardianAadharNumber.replace(/\s+/g, "");
        if (cleanGuardianAadhar && !/^\d{12}$/.test(cleanGuardianAadhar)) {
            toast.error("Guardian Aadhar number must be exactly 12 digits.");
            return;
        }

        setSubmitting(true);
        try {
            await api.post("/admissions", {
                studentName: studentName.trim(),
                gender,
                dateOfBirth: dateOfBirth || undefined,
                bloodGroup: bloodGroup.trim(),
                category,
                interestedClass,
                previousSchool: previousSchool.trim(),
                aadharNumber: cleanStudentAadhar,
                parentName: parentName.trim(),
                motherName: motherName.trim(),
                guardianName: (guardianName || parentName).trim(),
                guardianRelation,
                guardianOccupation: guardianOccupation.trim(),
                guardianAadharNumber: cleanGuardianAadhar,
                phone: phone.trim(),
                alternatePhone: alternatePhone.trim(),
                email: email.trim(),
                address: address.trim(),
                city: city.trim(),
                state: state.trim(),
                pinCode: pinCode.trim(),
                studentPhotoUrl,
                studentAadharUrl,
                guardianAadharUrl,
                status,
                testScore: testScore ? Number(testScore) : null,
                notes: notes.trim(),
            });
            toast.success(`Complete admission form for ${studentName.trim()} saved!`);
            onSaved();
            onClose();
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            toast.error(msg || "Unable to save admission form. Please check all fields.");
        } finally {
            setSubmitting(false);
        }
    };

    const photoPreview = resolveUploadPreviewUrl(studentPhotoUrl);

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start">
            <div className="w-full max-w-3xl my-4 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-6 py-4 text-white">
                    <div>
                        <h3 className="font-bold text-base">Student Admission & Registration Form</h3>
                        <p className="text-xs text-slate-300">Complete student profile, passport photo, Aadhar & parent/guardian KYC</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
                    {/* SECTION 1: PHOTO + STUDENT PROFILE */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700">
                            <User size={14} />
                            <span>1. Student Profile & Photo</span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                            {/* Photo Upload Box */}
                            <label className="w-28 h-32 shrink-0 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-500 hover:bg-blue-50/40 transition flex flex-col items-center justify-center cursor-pointer overflow-hidden relative">
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => handleFileUpload(e.target.files?.[0], "studentPhotoUrl")}
                                />
                                {uploadingField === "studentPhotoUrl" ? (
                                    <Loader2 size={22} className="animate-spin text-blue-600" />
                                ) : photoPreview ? (
                                    <img src={photoPreview} alt="Student" className="w-full h-full object-cover" />
                                ) : (
                                    <>
                                        <Camera size={22} className="text-slate-400 mb-1" />
                                        <span className="text-[10px] font-bold text-slate-500 text-center px-2">Upload Student Photo</span>
                                    </>
                                )}
                            </label>

                            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Student Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={studentName}
                                        onChange={(e) => setStudentName(e.target.value)}
                                        placeholder="e.g. Aarav Sharma"
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Applying For Class *</label>
                                    <select
                                        value={interestedClass}
                                        onChange={(e) => setInterestedClass(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold bg-white"
                                    >
                                        {grades.map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Gender *</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value as "MALE" | "FEMALE" | "OTHER")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold bg-white"
                                    >
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={dateOfBirth}
                                        onChange={(e) => setDateOfBirth(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Student Aadhar (12 digits)</label>
                                <input
                                    type="text"
                                    maxLength={14}
                                    value={aadharNumber}
                                    onChange={(e) => setAadharNumber(e.target.value)}
                                    placeholder="1234 5678 9012"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Student Aadhar Doc</label>
                                <label className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-blue-50 text-xs font-bold text-slate-700 cursor-pointer">
                                    <input
                                        type="file"
                                        accept="image/*,application/pdf"
                                        className="hidden"
                                        onChange={(e) => handleFileUpload(e.target.files?.[0], "studentAadharUrl")}
                                    />
                                    {uploadingField === "studentAadharUrl" ? (
                                        <Loader2 size={14} className="animate-spin text-blue-600" />
                                    ) : studentAadharUrl ? (
                                        <>
                                            <FileCheck2 size={14} className="text-emerald-600" />
                                            <span className="text-emerald-700">Uploaded</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={14} />
                                            <span>Upload Aadhar</span>
                                        </>
                                    )}
                                </label>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group</label>
                                <select
                                    value={bloodGroup}
                                    onChange={(e) => setBloodGroup(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
                                >
                                    <option value="">Select</option>
                                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                                        <option key={bg} value={bg}>{bg}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
                                >
                                    {["GENERAL", "OBC", "SC", "ST", "OTHER"].map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: PARENT & GUARDIAN DETAILS */}
                    <div className="space-y-4 border-t border-slate-100 pt-5">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                            <ShieldCheck size={14} />
                            <span>2. Parent, Guardian & KYC Details</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Father / Primary Parent Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={parentName}
                                    onChange={(e) => setParentName(e.target.value)}
                                    placeholder="e.g. Rajesh Sharma"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Mother Name</label>
                                <input
                                    type="text"
                                    value={motherName}
                                    onChange={(e) => setMotherName(e.target.value)}
                                    placeholder="e.g. Sunita Sharma"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Name (if different)</label>
                                <input
                                    type="text"
                                    value={guardianName}
                                    onChange={(e) => setGuardianName(e.target.value)}
                                    placeholder="Defaults to Father name"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Relation</label>
                                <select
                                    value={guardianRelation}
                                    onChange={(e) => setGuardianRelation(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white"
                                >
                                    {["Father", "Mother", "Grandparent", "Uncle / Aunt", "Legal Guardian"].map((rel) => (
                                        <option key={rel} value={rel}>{rel}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Occupation</label>
                                <input
                                    type="text"
                                    value={guardianOccupation}
                                    onChange={(e) => setGuardianOccupation(e.target.value)}
                                    placeholder="e.g. Business / Engineer"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Primary Contact Phone *</label>
                                <input
                                    type="text"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+91 98765 43210"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Aadhar (12 digits)</label>
                                <input
                                    type="text"
                                    maxLength={14}
                                    value={guardianAadharNumber}
                                    onChange={(e) => setGuardianAadharNumber(e.target.value)}
                                    placeholder="1234 5678 9012"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Aadhar Doc</label>
                                <label className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-emerald-50 text-xs font-bold text-slate-700 cursor-pointer">
                                    <input
                                        type="file"
                                        accept="image/*,application/pdf"
                                        className="hidden"
                                        onChange={(e) => handleFileUpload(e.target.files?.[0], "guardianAadharUrl")}
                                    />
                                    {uploadingField === "guardianAadharUrl" ? (
                                        <Loader2 size={14} className="animate-spin text-emerald-600" />
                                    ) : guardianAadharUrl ? (
                                        <>
                                            <FileCheck2 size={14} className="text-emerald-600" />
                                            <span className="text-emerald-700">Uploaded</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={14} />
                                            <span>Upload Guardian Aadhar</span>
                                        </>
                                    )}
                                </label>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="parent@example.com"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: ADDRESS & ACADEMIC HISTORY */}
                    <div className="space-y-3.5 border-t border-slate-100 pt-5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div className="sm:col-span-2">
                                <label className="text-xs font-bold text-slate-700 block mb-1">Residential Address</label>
                                <input
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="House No., Street, Locality"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Alternate Phone</label>
                                <input
                                    type="text"
                                    value={alternatePhone}
                                    onChange={(e) => setAlternatePhone(e.target.value)}
                                    placeholder="Emergency number"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">State</label>
                                <input
                                    type="text"
                                    value={state}
                                    onChange={(e) => setState(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">PIN Code</label>
                                <input
                                    type="text"
                                    maxLength={10}
                                    value={pinCode}
                                    onChange={(e) => setPinCode(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Previous School</label>
                                <input
                                    type="text"
                                    value={previousSchool}
                                    onChange={(e) => setPreviousSchool(e.target.value)}
                                    placeholder="If transferring"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Admission Stage</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as "ENQUIRY" | "APPLICATION")}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold bg-white"
                                >
                                    <option value="ENQUIRY">Enquiry Lead</option>
                                    <option value="APPLICATION">Formal Application</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Entrance Score (%)</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={testScore}
                                    onChange={(e) => setTestScore(e.target.value)}
                                    placeholder="Optional"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">Counselor / Document Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={2}
                                placeholder="Transport needs, birth certificate or transfer certificate remarks..."
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 resize-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || uploadingField !== null}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                        >
                            {submitting ? "Saving Admission..." : "Save Complete Admission"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdmissionFormModal;
