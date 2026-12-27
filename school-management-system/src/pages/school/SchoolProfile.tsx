import { useState, useRef, useEffect } from "react";
import api from "../../services/api";
import { useTenant, resolveSchoolAssetUrl, formatSchoolAddress } from "../../context/TenantProvider";
import {
    Building,
    Edit2,
    Save,
    X,
    Phone,
    Mail,
    Globe,
    MapPin,
    User,
    Upload,
    Image as ImageIcon,
    Award,
    CheckCircle2,
    ShieldCheck,
    Sparkles,
    Calendar,
    Palette
} from "lucide-react";
import toast from "react-hot-toast";

const BRAND_SWATCHES = [
    { label: "Sapphire", color: "#2563EB" },
    { label: "Indigo", color: "#4F46E5" },
    { label: "Emerald", color: "#059669" },
    { label: "Teal", color: "#0D9488" },
    { label: "Amber", color: "#D97706" },
    { label: "Crimson", color: "#DC2626" },
    { label: "Midnight", color: "#0F172A" }
];

interface SchoolData {
    name: string;
    code: string;
    tagline: string;
    themeColor: string;
    logoUrl: string;
    establishedYear: string;
    principalName: string;
    directorName: string;
    principalSignatureUrl?: string;
    directorSignatureUrl?: string;
    affiliationBoard: string;
    affiliationNo: string;
    accreditation: string;
    email: string;
    phone: string;
    website: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
    description: string;
}

const EMPTY_SCHOOL_DATA: SchoolData = {
    name: "",
    code: "",
    tagline: "",
    themeColor: "#2563EB",
    logoUrl: "",
    establishedYear: "",
    principalName: "",
    directorName: "",
    principalSignatureUrl: "",
    directorSignatureUrl: "",
    affiliationBoard: "",
    affiliationNo: "",
    accreditation: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",
    description: ""
};

const SchoolProfile = () => {
    const { reloadTenant } = useTenant();
    const [isEditing, setIsEditing] = useState(false);
    const [school, setSchool] = useState<SchoolData>(EMPTY_SCHOOL_DATA);
    const [formData, setFormData] = useState<SchoolData>(EMPTY_SCHOOL_DATA);
    const [saving, setSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    const logoInputRef = useRef<HTMLInputElement>(null);
    const principalSigInputRef = useRef<HTMLInputElement>(null);
    const directorSigInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get<{
                    data: Partial<SchoolData> & {
                        logo?: string;
                        tagline?: string;
                        settings?: { logoUrl?: string; themeColor?: string; tagline?: string };
                    };
                }>("/school/profile");
                if (res.data?.data) {
                    const d = res.data.data;
                    const mapped: SchoolData = {
                        name: d.name || "",
                        code: d.code || "",
                        tagline: d.tagline || d.settings?.tagline || "",
                        themeColor: d.settings?.themeColor || "#2563EB",
                        logoUrl: d.logo || d.settings?.logoUrl || "",
                        establishedYear: d.establishedYear ? String(d.establishedYear) : "",
                        principalName: d.principalName || "",
                        directorName: d.directorName || "",
                        principalSignatureUrl: d.principalSignatureUrl || "",
                        directorSignatureUrl: d.directorSignatureUrl || "",
                        affiliationBoard: d.affiliationBoard || "",
                        affiliationNo: d.affiliationNo || "",
                        accreditation: d.accreditation || "",
                        email: d.email || "",
                        phone: d.phone || "",
                        website: d.website || "",
                        address: d.address || "",
                        city: d.city || "",
                        state: d.state || "",
                        pinCode: d.pinCode || "",
                        country: d.country || "India",
                        description: d.description || ""
                    };
                    setSchool(mapped);
                    setFormData(mapped);
                }
            } catch (err) {
                console.error("Failed to load school profile:", err);
            }
        };
        fetchProfile();
    }, []);

    const handleEditToggle = () => {
        if (!isEditing) {
            setFormData({ ...school });
        }
        setIsEditing(!isEditing);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof SchoolData) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            toast.error("File size must be under 2MB.");
            return;
        }
        try {
            setUploadingField(fieldName);
            const payload = new FormData();
            payload.append("file", file);
            const uploadRes = await api.post<{ data?: { url?: string } }>("/upload", payload, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            const uploadedUrl = uploadRes.data?.data?.url;
            if (!uploadedUrl) {
                throw new Error("Server did not return an uploaded asset URL");
            }
            setFormData(prev => ({
                ...prev,
                [fieldName]: uploadedUrl
            }));
            toast.success(`${fieldName === "logoUrl" ? "School logo" : "Signature"} uploaded!`);
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message || "Failed to upload image";
            toast.error(msg);
        } finally {
            setUploadingField(null);
            e.target.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const parsedYear = Number(formData.establishedYear);
            await api.put("/school/profile", {
                name: formData.name,
                tagline: formData.tagline,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                pinCode: formData.pinCode,
                country: formData.country,
                website: formData.website,
                affiliationBoard: formData.affiliationBoard,
                affiliationNo: formData.affiliationNo,
                accreditation: formData.accreditation,
                establishedYear: Number.isFinite(parsedYear) && parsedYear > 1800 ? parsedYear : undefined,
                principalName: formData.principalName,
                directorName: formData.directorName,
                principalSignatureUrl: formData.principalSignatureUrl,
                directorSignatureUrl: formData.directorSignatureUrl,
                logo: formData.logoUrl,
                description: formData.description,
                settings: {
                    themeColor: formData.themeColor,
                    logoUrl: formData.logoUrl,
                    customName: formData.name,
                    tagline: formData.tagline
                }
            });
            setSchool({ ...formData });
            setIsEditing(false);
            await reloadTenant();
            toast.success("School branding & profile synced across all portals!");
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to update profile";
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const activeData = isEditing ? formData : school;
    const previewLogo = resolveSchoolAssetUrl(activeData.logoUrl);
    const previewAddress = formatSchoolAddress(activeData) || activeData.address || "Campus address not configured yet";
    const previewAccent = activeData.themeColor || "#2563EB";

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>School Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">School Profile</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Building size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">School Profile & Institutional Branding</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure institutional governance, board accreditation, digital signatures & official school seals</p>
                    </div>
                </div>
                <div>
                    {!isEditing ? (
                        <button
                            onClick={handleEditToggle}
                            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                        >
                            <Edit2 size={16} />
                            <span>Edit Profile</span>
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleEditToggle}
                                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                            >
                                <X size={16} />
                                <span>Cancel</span>
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition cursor-pointer active:scale-95 disabled:opacity-60"
                            >
                                <Save size={16} />
                                <span>{saving ? "Saving..." : "Save & Sync Branding"}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* LIVE MULTI-PANEL BRANDING PREVIEW */}
            <div
                className="rounded-2xl border border-slate-200 p-5 text-white shadow-sm"
                style={{
                    background: `linear-gradient(125deg, #070D1D 0%, #102452 55%, ${previewAccent} 100%)`
                }}
            >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3.5 min-w-0">
                        {previewLogo ? (
                            <img
                                src={previewLogo}
                                alt="School Brand Preview"
                                className="h-14 w-14 rounded-2xl bg-white p-1.5 object-contain shadow-md shrink-0"
                            />
                        ) : (
                            <div
                                className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-2xl text-white border border-white/25 shadow-md shrink-0"
                                style={{ backgroundColor: previewAccent }}
                            >
                                {(activeData.name || "S").charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-200 block">
                                Live Portal Preview (Director • Principal • Teacher • Student • Parent)
                            </span>
                            <h2 className="text-lg sm:text-xl font-black truncate mt-0.5">
                                {activeData.name || "Your School Name"}
                            </h2>
                            <p className="text-xs text-slate-200 truncate">
                                {[activeData.tagline, previewAddress].filter(Boolean).join(" • ")}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                        {activeData.code && (
                            <span className="rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold">
                                Code: {activeData.code}
                            </span>
                        )}
                        {activeData.affiliationBoard && (
                            <span className="rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold">
                                {activeData.affiliationBoard.split("(")[0].trim()}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Established Year</span>
                        <Calendar size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{school.establishedYear || "—"} <span className="text-xs font-semibold text-slate-500">Founded</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">{school.tagline || "School motto / tagline"}</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Affiliation Board</span>
                        <Award size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1 truncate">{school.affiliationBoard ? school.affiliationBoard.split("(")[0].trim() : "Not Set"}</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Affiliation: {school.affiliationNo || "Pending"}
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Quality Accreditation</span>
                        <ShieldCheck size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1 truncate">{school.accreditation || "Verified"}</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">{school.code ? `Code: ${school.code}` : "Multi-portal live"}</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Campus Location</span>
                        <MapPin size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-amber-700 mt-1 truncate">{school.city || "Campus"}</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5 truncate">{previewAddress}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
                {/* 1. Logo & Identity Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
                    <div className="relative group">
                        {isEditing ? (
                            <div
                                onClick={() => logoInputRef.current?.click()}
                                className="relative flex h-32 w-32 items-center justify-center rounded-2xl bg-slate-50 border-2 border-dashed border-blue-400 hover:border-blue-600 text-blue-600 cursor-pointer overflow-hidden transition"
                                title="Click to upload school logo"
                            >
                                {formData.logoUrl ? (
                                    <img src={resolveSchoolAssetUrl(formData.logoUrl)} alt="School Logo" className="h-full w-full object-contain p-2" />
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-2 text-center">
                                        <Upload size={22} className="text-blue-500 mb-1" />
                                        <span className="text-[10px] font-bold text-blue-600">
                                            {uploadingField === "logoUrl" ? "Uploading..." : "Upload Logo"}
                                        </span>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={logoInputRef}
                                    accept="image/*"
                                    onChange={(e) => handleFileUpload(e, "logoUrl")}
                                    className="hidden"
                                />
                            </div>
                        ) : (
                            <div className="relative flex h-32 w-32 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 font-extrabold text-4xl shadow-inner select-none uppercase overflow-hidden">
                                {school.logoUrl ? (
                                    <img src={resolveSchoolAssetUrl(school.logoUrl)} alt="School Logo" className="h-full w-full object-contain p-2" />
                                ) : (
                                    <span>{(school.name || "S").charAt(0)}</span>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="w-full space-y-1">
                        <h3 className="font-black text-slate-800 text-lg leading-snug">{school.name}</h3>
                        {school.tagline && (
                            <p className="text-xs font-medium text-slate-500">{school.tagline}</p>
                        )}
                        <p className="text-xs text-slate-500 font-mono font-bold">Institution Code: {school.code}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                        <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs text-slate-600 font-medium">
                            Est. Year: {school.establishedYear || "—"}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs text-emerald-700 font-bold">
                            <CheckCircle2 size={12} /> Active Institution
                        </span>
                    </div>

                    {isEditing && (
                        <div className="w-full pt-3 border-t border-slate-100 space-y-3 text-center">
                            <div className="flex items-center justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => logoInputRef.current?.click()}
                                    className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <ImageIcon size={14} /> {formData.logoUrl ? "Change Logo" : "Upload Logo"}
                                </button>
                                {formData.logoUrl && (
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, logoUrl: "" }))}
                                        className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                            <div className="text-left space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                    <Palette size={12} /> Brand Theme Color
                                </label>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {BRAND_SWATCHES.map((swatch) => (
                                        <button
                                            key={swatch.color}
                                            type="button"
                                            title={swatch.label}
                                            onClick={() => setFormData(prev => ({ ...prev, themeColor: swatch.color }))}
                                            className={`h-6 w-6 rounded-full border-2 transition cursor-pointer ${
                                                formData.themeColor.toUpperCase() === swatch.color
                                                    ? "border-slate-900 scale-110"
                                                    : "border-white shadow-xs"
                                            }`}
                                            style={{ backgroundColor: swatch.color }}
                                        />
                                    ))}
                                    <input
                                        type="color"
                                        aria-label="Custom brand color"
                                        value={/^#[0-9A-Fa-f]{6}$/.test(formData.themeColor) ? formData.themeColor : "#2563EB"}
                                        onChange={(e) => setFormData(prev => ({ ...prev, themeColor: e.target.value }))}
                                        className="h-6 w-8 rounded border border-slate-200 cursor-pointer p-0"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 2. Institutional Parameters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                            <Award size={18} className="text-blue-600" />
                            Institutional Governance Parameters
                        </h3>
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                            Board Affiliation
                        </span>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {/* School Name */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">School Name</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                    required
                                />
                            ) : (
                                <p className="text-sm font-bold text-slate-800">{school.name}</p>
                            )}
                        </div>

                        {/* School Code */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Institution Code</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono"
                                    required
                                />
                            ) : (
                                <p className="text-sm font-mono font-bold text-slate-700">{school.code}</p>
                            )}
                        </div>

                        {/* Tagline / Motto */}
                        <div className="space-y-1 sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">School Tagline / Motto</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="tagline"
                                    value={formData.tagline}
                                    placeholder="e.g. Empowering Future Leaders Through Holistic Education"
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-medium text-slate-700">{school.tagline || "—"}</p>
                            )}
                        </div>

                        {/* Affiliation Board */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Affiliation Board</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="affiliationBoard"
                                    value={formData.affiliationBoard}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-slate-800">{school.affiliationBoard}</p>
                            )}
                        </div>

                        {/* Affiliation Number */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Affiliation Number</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="affiliationNo"
                                    value={formData.affiliationNo}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono"
                                />
                            ) : (
                                <p className="text-sm font-mono font-bold text-blue-700">{school.affiliationNo}</p>
                            )}
                        </div>

                        {/* Established Year */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Established Year</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="establishedYear"
                                    value={formData.establishedYear}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-slate-800">{school.establishedYear}</p>
                            )}
                        </div>

                        {/* Accreditation */}
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Quality Accreditation</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="accreditation"
                                    value={formData.accreditation}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-emerald-700">{school.accreditation}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. Leadership & Authorities */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 flex items-center gap-2">
                        <User size={18} className="text-blue-600" />
                        Campus Leadership
                    </h3>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Principal / Head of Institution</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="principalName"
                                    value={formData.principalName}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-bold text-slate-800">{school.principalName}</p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Managing Director / Secretary</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="directorName"
                                    value={formData.directorName}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-bold text-slate-800">{school.directorName}</p>
                            )}
                        </div>
                    </div>

                    {/* Official Signatures Container */}
                    <div className="pt-4 border-t border-slate-100">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                            Official Digital Signatures (Used on Marksheets & ID Cards)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {/* Principal Signature */}
                            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-center">
                                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Principal Signature</span>
                                {isEditing ? (
                                    <div
                                        onClick={() => principalSigInputRef.current?.click()}
                                        className="h-14 border border-dashed border-slate-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-100 transition overflow-hidden"
                                    >
                                        {formData.principalSignatureUrl ? (
                                            <img src={resolveSchoolAssetUrl(formData.principalSignatureUrl)} alt="Principal Signature" className="h-full object-contain p-1" />
                                        ) : (
                                            <span className="text-[10px] font-bold text-blue-600">+ Upload</span>
                                        )}
                                        <input
                                            type="file"
                                            ref={principalSigInputRef}
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, "principalSignatureUrl")}
                                            className="hidden"
                                        />
                                    </div>
                                ) : (
                                    <div className="h-12 flex items-center justify-center">
                                        {school.principalSignatureUrl ? (
                                            <img src={resolveSchoolAssetUrl(school.principalSignatureUrl)} alt="Principal Signature" className="h-full object-contain" />
                                        ) : (
                                            <span className="font-serif italic font-bold text-slate-600 text-sm">{school.principalName}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Director Signature */}
                            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-center">
                                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Director Signature</span>
                                {isEditing ? (
                                    <div
                                        onClick={() => directorSigInputRef.current?.click()}
                                        className="h-14 border border-dashed border-slate-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-100 transition overflow-hidden"
                                    >
                                        {formData.directorSignatureUrl ? (
                                            <img src={resolveSchoolAssetUrl(formData.directorSignatureUrl)} alt="Director Signature" className="h-full object-contain p-1" />
                                        ) : (
                                            <span className="text-[10px] font-bold text-blue-600">+ Upload</span>
                                        )}
                                        <input
                                            type="file"
                                            ref={directorSigInputRef}
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, "directorSignatureUrl")}
                                            className="hidden"
                                        />
                                    </div>
                                ) : (
                                    <div className="h-12 flex items-center justify-center">
                                        {school.directorSignatureUrl ? (
                                            <img src={resolveSchoolAssetUrl(school.directorSignatureUrl)} alt="Director Signature" className="h-full object-contain" />
                                        ) : (
                                            <span className="font-serif italic font-bold text-slate-600 text-sm">{school.directorName}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Contact & Address */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-4">
                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 flex items-center gap-2">
                        <MapPin size={18} className="text-blue-600" />
                        Contact Coordinates & Location
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Official Email</label>
                            {isEditing ? (
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5"><Mail size={14} className="text-slate-400" /> {school.email}</p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Phone / Helpdesk</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5"><Phone size={14} className="text-slate-400" /> {school.phone}</p>
                            )}
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Campus Address</label>
                            {isEditing ? (
                                <div className="space-y-2.5">
                                    <input
                                        type="text"
                                        name="address"
                                        placeholder="Street / Sector / Campus Plot"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                        <input
                                            type="text"
                                            name="city"
                                            placeholder="City"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        />
                                        <input
                                            type="text"
                                            name="state"
                                            placeholder="State"
                                            value={formData.state}
                                            onChange={handleInputChange}
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        />
                                        <input
                                            type="text"
                                            name="pinCode"
                                            placeholder="PIN Code"
                                            value={formData.pinCode}
                                            onChange={handleInputChange}
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm font-medium text-slate-700">{previewAddress}{school.country ? `, ${school.country}` : ""}</p>
                            )}
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Official Portal Website</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleInputChange}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
                            ) : (
                                <p className="text-sm font-semibold text-blue-600 flex items-center gap-1.5"><Globe size={14} className="text-slate-400" /> {school.website}</p>
                            )}
                        </div>
                    </div>
                </div>
            </form>

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Automated Document Synchronization</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Institution details, affiliation numbers, and leadership signatures configured here propagate dynamically onto official Student ID cards, Fee Receipts, and Term Marksheets.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">CBSE Board Accreditation Security</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            School codes and affiliation certificates are cryptographically watermarked onto all exported compliance dossiers and admit cards.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SchoolProfile;
