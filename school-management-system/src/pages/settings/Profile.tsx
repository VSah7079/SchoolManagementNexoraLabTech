import { useState } from "react";
import { 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Shield, 
    CheckCircle, 
    ShieldCheck, 
    KeyRound, 
    Building2, 
    Calendar, 
    Upload, 
    Sparkles, 
    Lock,
    Save,
    Camera
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";

const Profile = () => {
    const { user } = useAuth();
    const isReadOnly = user?.role === "STUDENT" || user?.role === "PARENT";

    const [name, setName] = useState(user?.name || "Dr. Rajeshwar Singhania");
    const [email, setEmail] = useState(user?.email || "director@delhipublicacademy.edu.in");
    const [phone, setPhone] = useState(user?.phone || "+91 98765 00000");
    const [address, setAddress] = useState("Main Administrative Block, School Campus, New Delhi, India");
    const [qualification, setQualification] = useState("Ph.D. Educational Leadership, M.Sc., B.Ed");
    const [designation] = useState(user?.role ? user.role.replace("_", " ") : "Institutional Director");
    const [employeeId] = useState(user?.id || "DIR-2026-001");
    
    // Security states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isReadOnly) return;
        toast.success("Executive Profile credentials and contact info updated!");
    };

    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill in all password fields.");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }
        toast.success("Password updated securely! New session initialized.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
    };

    const roleTitle = user?.role ? user.role.replace("_", " ") : "Director";

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>System Administration</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Executive Profile & Credentials</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <User size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Executive Profile & Administrative Account</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Manage your institution digital signatures, 2FA security credentials, and contact details</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        Account Status: Active & Verified
                    </span>
                </div>
            </div>

            {/* 1. TOP 4 KPI PROFILE STAT CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Assigned Role</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Shield size={14} />
                        </div>
                    </div>
                    <p className="text-xl font-black text-slate-800 mt-1">{roleTitle}</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Full root permissions</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Account Security</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <ShieldCheck size={14} />
                        </div>
                    </div>
                    <p className="text-xl font-black text-emerald-600 mt-1">2FA Protected</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Biometric & SMS OTP</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Digital Signatures</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <Sparkles size={14} />
                        </div>
                    </div>
                    <p className="text-xl font-black text-purple-600 mt-1">Verified (CBSE)</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Auto-appended on marksheets</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Session Active Since</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Calendar size={14} />
                        </div>
                    </div>
                    <p className="text-xl font-black text-amber-600 mt-1">Session 2026-27</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Primary Administrator</p>
                </div>
            </div>

            {/* 2. PROFILE & EDIT FORM GRID */}
            <div className="grid gap-6 lg:grid-cols-3 items-start">
                {/* Executive Avatar Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col items-center text-center space-y-4">
                    <div className="relative">
                        <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-700 text-white flex items-center justify-center text-3xl font-black shadow-lg shadow-blue-500/20 border-4 border-white ring-2 ring-blue-100">
                            {name.split(" ").map(n => n.charAt(0)).slice(0, 2).join("")}
                        </div>
                        <button
                            type="button"
                            onClick={() => toast.success("Photo upload dialog opened")}
                            className="absolute bottom-1 right-1 p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-md transition cursor-pointer"
                            title="Change Avatar"
                        >
                            <Camera size={14} />
                        </button>
                    </div>

                    <div className="space-y-1">
                        <h3 className="font-black text-slate-900 text-lg">{name}</h3>
                        <p className="text-xs font-bold text-blue-600">{designation}</p>
                        <p className="text-xs text-slate-500 font-medium">{qualification}</p>
                    </div>

                    <div className="w-full pt-3 border-t border-slate-100 space-y-2 text-left text-xs">
                        <div className="flex items-center justify-between py-1 text-slate-600">
                            <span className="text-slate-400">Employee ID:</span>
                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{employeeId}</span>
                        </div>
                        <div className="flex items-center justify-between py-1 text-slate-600">
                            <span className="text-slate-400">Campus Affiliation:</span>
                            <span className="font-bold text-slate-800">Main Campus</span>
                        </div>
                        <div className="flex items-center justify-between py-1 text-slate-600">
                            <span className="text-slate-400">Security Clearance:</span>
                            <span className="font-bold text-emerald-600">Tier-1 Root Admin</span>
                        </div>
                    </div>
                </div>

                {/* Personal & Institutional Details Form */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-6">
                    <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                        <div>
                            <h3 className="font-extrabold text-slate-800 text-base">Administrative Credentials & Contact</h3>
                            <p className="text-xs text-slate-500">Update official contact channels and campus address</p>
                        </div>
                    </div>

                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                                    <User size={13} className="text-slate-400" /> Full Official Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    disabled={isReadOnly}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                                    <Mail size={13} className="text-slate-400" /> Institutional Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    disabled={isReadOnly}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                                    <Phone size={13} className="text-slate-400" /> Direct Contact Number
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    disabled={isReadOnly}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                                    <Sparkles size={13} className="text-slate-400" /> Academic Qualifications
                                </label>
                                <input
                                    type="text"
                                    value={qualification}
                                    disabled={isReadOnly}
                                    onChange={(e) => setQualification(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                                <MapPin size={13} className="text-slate-400" /> Executive Office Location
                            </label>
                            <input
                                type="text"
                                value={address}
                                disabled={isReadOnly}
                                onChange={(e) => setAddress(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                required
                            />
                        </div>

                        {!isReadOnly && (
                            <div className="flex justify-end pt-3 border-t border-slate-100">
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    <Save size={15} />
                                    <span>Save Profile Details</span>
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>

            {/* 3. PASSWORD & SECURITY UPDATE FORM */}
            {!isReadOnly && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                    <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                                <KeyRound size={18} />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">Security & Authentication Password</h3>
                                <p className="text-xs text-slate-500">Ensure a strong 12+ character alphanumeric passphrase</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-2xl">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Current Passphrase</label>
                            <input
                                type="password"
                                placeholder="••••••••••••"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono"
                                required
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">New Secure Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Confirm New Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                className="flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer shadow-xs"
                            >
                                <Lock size={15} />
                                <span>Update Security Passphrase</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Two-Factor Authentication Security</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        The Director's root account requires hardware security keys or authenticator apps (TOTP) to authorize fee refunds and salary disbursements.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Session tokens expire automatically after 8 hours of inactivity.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Login locations are cross-checked with authorized institutional IP ranges.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Institutional Digital Signature Seal
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Active Seal
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Your verified digital signature is stored in an encrypted vault and automatically applied to generated student marksheets and fee invoices.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Digital Signature Seal verified!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Re-Verify Digital Signature Seal</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
