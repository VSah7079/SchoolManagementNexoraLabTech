import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    Building2,
    User,
    KeyRound,
    ArrowRight,
    Loader2,
    ShieldCheck,
    ArrowLeft,
    CreditCard,
    Layers,
    Clock
} from "lucide-react";
import api from "../../services/api";
import { getTenantDisplayHost, getTenantRootSuffix } from "../../utils/tenant";
import logoImg from "../../assets/nexora-logo.png";

interface PublicPlan {
    _id: string;
    name: string;
    slug: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
    maxStudents: number;
    maxTeachers: number;
    isPopular?: boolean;
}

interface PublicPaymentInfo {
    platformName: string;
    supportEmail: string;
    supportPhone: string;
    upiId: string;
    bankDetails: string;
    razorpayEnabled: boolean;
}

const FALLBACK_PLANS: PublicPlan[] = [
    {
        _id: "free",
        name: "Free 14-Day Trial",
        slug: "FREE",
        description: "Evaluate all core school modules free for 14 days.",
        priceMonthly: 0,
        priceYearly: 0,
        maxStudents: 100,
        maxTeachers: 15
    },
    {
        _id: "standard",
        name: "Standard School",
        slug: "STANDARD",
        description: "Complete campus automation for single-branch schools.",
        priceMonthly: 4999,
        priceYearly: 47988,
        maxStudents: 1500,
        maxTeachers: 100,
        isPopular: true
    },
    {
        _id: "premium",
        name: "Premium Institutional",
        slug: "PREMIUM",
        description: "Multi-campus unlimited suite with transport & library.",
        priceMonthly: 9999,
        priceYearly: 95988,
        maxStudents: 10000,
        maxTeachers: 500
    }
];

export default function RegisterSchool() {
    const [searchParams] = useSearchParams();
    const initialPlan = (searchParams.get("plan") || "FREE").toUpperCase();
    const initialCycle = searchParams.get("cycle")?.toUpperCase() === "MONTHLY" ? "MONTHLY" : "YEARLY";

    const [plans, setPlans] = useState<PublicPlan[]>(FALLBACK_PLANS);
    const [paymentInfo, setPaymentInfo] = useState<PublicPaymentInfo | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        subdomain: "",
        email: "",
        phone: "",
        address: "",
        adminName: "",
        adminEmail: "",
        selectedPlan: initialPlan,
        billingCycle: initialCycle as "MONTHLY" | "YEARLY",
        submitUtrNow: false,
        paymentMethod: "UPI",
        transactionId: "",
        paymentNotes: ""
    });

    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState<{
        requestCode: string;
        schoolName: string;
        subdomain: string;
        directorEmail: string;
        invoiceNumber?: string;
        requestedPlan: string;
    } | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        api.get<{ data: { plans: PublicPlan[]; paymentInfo: PublicPaymentInfo } }>("/auth/plans")
            .then((res) => {
                if (!active) return;
                if (Array.isArray(res.data?.data?.plans) && res.data.data.plans.length > 0) {
                    setPlans(res.data.data.plans);
                }
                if (res.data?.data?.paymentInfo) {
                    setPaymentInfo(res.data.data.paymentInfo);
                }
            })
            .catch(() => {
                // Keep fallback plans silently
            });
        return () => {
            active = false;
        };
    }, []);

    const activePlan = plans.find((p) => p.slug.toUpperCase() === formData.selectedPlan) || plans[0];
    const isPaidPlanSelected = formData.selectedPlan !== "FREE" && (activePlan?.priceMonthly || 0) > 0;
    const selectedPlanPrice = formData.billingCycle === "MONTHLY" ? activePlan?.priceMonthly || 0 : activePlan?.priceYearly || 0;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (isPaidPlanSelected && formData.submitUtrNow && !formData.transactionId.trim()) {
            setError("Please enter your UPI / Bank UTR transaction reference, or uncheck to pay after login.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await api.post<{
                data: {
                    requestCode?: string;
                    purchaseRequest?: { invoiceNumber: string } | null;
                    requestedPlan: string;
                };
            }>("/auth/register-school", {
                name: formData.name,
                subdomain: formData.subdomain.trim().toLowerCase(),
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                adminName: formData.adminName,
                adminEmail: formData.adminEmail,
                selectedPlan: formData.selectedPlan,
                billingCycle: formData.billingCycle,
                paymentMethod: formData.submitUtrNow ? formData.paymentMethod : undefined,
                transactionId: formData.submitUtrNow ? formData.transactionId.trim() : undefined,
                paymentNotes: formData.submitUtrNow ? formData.paymentNotes.trim() : undefined
            });

            const sub = formData.subdomain.trim().toLowerCase();
            setSuccessData({
                requestCode: res.data?.data?.requestCode || "REQ-SUBMITTED",
                schoolName: formData.name.trim(),
                subdomain: sub,
                directorEmail: formData.adminEmail.trim().toLowerCase(),
                invoiceNumber: res.data?.data?.purchaseRequest?.invoiceNumber,
                requestedPlan: res.data?.data?.requestedPlan || formData.selectedPlan
            });
        } catch (err: unknown) {
            console.error("Registration error:", err);
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || "Something went wrong during registration. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (successData) {
        return (
            <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center px-4 sm:px-6 py-10">
                <div className="max-w-lg w-full bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl sm:rounded-3xl text-center shadow-xl">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 border border-amber-200 text-amber-600">
                        <Clock className="h-7 w-7" />
                    </div>
                    <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                        Registration Request Sent!
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                        Your onboarding request for <strong>{successData.schoolName}</strong> has been sent to the <strong>Super Admin</strong> for verification.
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider">
                        <Clock className="h-3.5 w-3.5" /> Status: Pending Super Admin Approval
                    </div>

                    {successData.invoiceNumber && (
                        <div className="mt-5 p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-left space-y-1">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 uppercase tracking-wider">
                                <CreditCard className="h-3.5 w-3.5" /> Payment Reference Recorded
                            </div>
                            <p className="text-xs text-indigo-900 leading-relaxed">
                                Invoice Request <strong>{successData.invoiceNumber}</strong> for the <strong>{successData.requestedPlan}</strong> plan has been attached for Super Admin review.
                            </p>
                        </div>
                    )}

                    <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Request Ref</span>
                            <span className="font-mono text-xs font-extrabold text-slate-800">{successData.requestCode}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-200">
                            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Requested Workspace</span>
                            <div className="mt-0.5 font-mono text-xs text-indigo-700 font-semibold break-all">
                                {getTenantDisplayHost(successData.subdomain)}
                            </div>
                        </div>
                        <div className="pt-2 border-t border-slate-200">
                            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block">Director Contact Email</span>
                            <div className="mt-0.5 font-mono text-xs text-slate-800 font-semibold break-all">
                                {successData.directorEmail}
                            </div>
                        </div>
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Requested Plan</span>
                            <span className="text-xs font-extrabold text-indigo-700">{successData.requestedPlan}</span>
                        </div>
                    </div>

                    <div className="mt-5 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-left text-xs text-emerald-950 leading-relaxed">
                        <strong>What happens next?</strong> Once the Super Admin approves your registration request, your official <strong>School ID (SCH code)</strong>, <strong>Director Login ID</strong>, and <strong>Password</strong> will be generated and shared with you before login is enabled.
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <Link
                            to="/"
                            className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-3 text-sm font-bold text-slate-700 transition cursor-pointer"
                        >
                            <ArrowLeft className="h-4 w-4" /> Back to Home
                        </Link>
                        <Link
                            to="/login"
                            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 py-3 text-sm font-bold text-white shadow-md transition cursor-pointer"
                        >
                            Login Portal <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 py-8 sm:py-12 px-4 sm:px-6 flex flex-col justify-center">
            <div className="max-w-4xl w-full mx-auto">
                <div className="text-center mb-7 sm:mb-9 flex flex-col items-center">
                    <Link to="/" className="mb-4 inline-flex items-center hover:opacity-90 transition-opacity">
                        <img
                            src={logoImg}
                            alt="Nexora Lab Technologies"
                            className="h-12 sm:h-16 w-auto object-contain"
                        />
                    </Link>
                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                        Onboard Your School
                    </h1>
                    <p className="mt-2 text-slate-600 text-xs sm:text-sm max-w-md leading-relaxed">
                        Register your institution, choose your SaaS plan, and launch your workspace in under 2 minutes.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl shadow-lg shadow-slate-200/50 space-y-7">
                    {error && (
                        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                            {error}
                        </div>
                    )}

                    {/* Section 1: School Identity */}
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                            <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-indigo-600" /> 1. School Information
                            </h3>
                            <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">Institution Profile</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">School Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Delhi Public School"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subdomain URL Prefix *</label>
                                <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-indigo-500 focus-within:bg-white transition overflow-hidden">
                                    <input
                                        type="text"
                                        name="subdomain"
                                        required
                                        value={formData.subdomain}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                                            })
                                        }
                                        placeholder="dps"
                                        className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none font-mono"
                                    />
                                    <span className="bg-slate-100 px-3 py-2.5 text-xs text-slate-600 font-semibold border-l border-slate-200 shrink-0 max-w-[140px] truncate">
                                        {getTenantRootSuffix()}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Official School Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="info@school.com"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">School Phone *</label>
                                <input
                                    type="text"
                                    name="phone"
                                    required
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+91 98765 43210"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">School Address *</label>
                                <textarea
                                    name="address"
                                    required
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Full street address, city, state & PIN code..."
                                    rows={2}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Plan Selection */}
                    <div className="border-t border-slate-100 pt-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <Layers className="h-4 w-4 text-indigo-600" /> 2. Select Plan &amp; Billing Cycle
                            </h3>
                            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, billingCycle: "MONTHLY" })}
                                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                                        formData.billingCycle === "MONTHLY" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
                                    }`}
                                >
                                    Monthly
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, billingCycle: "YEARLY" })}
                                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                                        formData.billingCycle === "YEARLY" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
                                    }`}
                                >
                                    Yearly
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                            {plans.map((p) => {
                                const slug = p.slug.toUpperCase();
                                const isSelected = formData.selectedPlan === slug;
                                const price = formData.billingCycle === "MONTHLY" ? p.priceMonthly : p.priceYearly;
                                return (
                                    <button
                                        key={p._id || slug}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, selectedPlan: slug })}
                                        className={`text-left p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                                            isSelected
                                                ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20"
                                                : "border-slate-200 bg-slate-50/60 hover:bg-white"
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-extrabold text-slate-900">{p.name}</span>
                                                {p.isPopular && (
                                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-600 text-white">
                                                        Popular
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-2 text-lg font-black text-indigo-700 tabular-nums">
                                                {price > 0 ? `₹${price.toLocaleString("en-IN")}` : "₹0"}
                                                <span className="text-[11px] font-semibold text-slate-500">
                                                    {price > 0 ? ` / ${formData.billingCycle === "MONTHLY" ? "month" : "year"}` : " / 14 days"}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{p.description}</p>
                                        </div>
                                        <div className="mt-3 pt-2 border-t border-slate-200/70 text-[10px] font-bold text-slate-500">
                                            Up to {p.maxStudents} Students • {p.maxTeachers} Teachers
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {isPaidPlanSelected && (
                            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="text-xs text-indigo-950 font-semibold">
                                        Selected: <strong>{activePlan?.name}</strong> (₹{selectedPlanPrice.toLocaleString("en-IN")}). Your request goes to Super Admin for verification &amp; account activation.
                                    </div>
                                    <label className="inline-flex items-center gap-2 text-xs font-bold text-indigo-800 cursor-pointer shrink-0">
                                        <input
                                            type="checkbox"
                                            checked={formData.submitUtrNow}
                                            onChange={(e) => setFormData({ ...formData, submitUtrNow: e.target.checked })}
                                            className="h-4 w-4 rounded text-indigo-600"
                                        />
                                        Already paid via UPI/Bank? Enter UTR
                                    </label>
                                </div>

                                {formData.submitUtrNow && (
                                    <div className="pt-3 border-t border-indigo-200/70 space-y-3">
                                        {(paymentInfo?.upiId || paymentInfo?.bankDetails) ? (
                                            <div className="p-3 rounded-xl bg-white border border-indigo-100 text-xs text-slate-700 space-y-1">
                                                {paymentInfo.upiId && (
                                                    <div><strong>UPI ID:</strong> <span className="font-mono text-indigo-700">{paymentInfo.upiId}</span></div>
                                                )}
                                                {paymentInfo.bankDetails && (
                                                    <div className="whitespace-pre-line"><strong>Bank Details:</strong> {paymentInfo.bankDetails}</div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="p-3 rounded-xl bg-white border border-indigo-100 text-xs text-slate-600">
                                                Transfer ₹{selectedPlanPrice.toLocaleString("en-IN")} to Nexora Lab Technologies ({paymentInfo?.supportPhone || "+91 70798 84369"}) and enter the UTR/Ref ID below for instant Super Admin verification.
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Mode</label>
                                                <select
                                                    name="paymentMethod"
                                                    value={formData.paymentMethod}
                                                    onChange={handleChange}
                                                    className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-semibold"
                                                >
                                                    <option value="UPI">UPI / QR</option>
                                                    <option value="BANK_TRANSFER">NEFT / IMPS / RTGS</option>
                                                    <option value="CHEQUE">Cheque</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">Transaction Ref / UTR *</label>
                                                <input
                                                    type="text"
                                                    name="transactionId"
                                                    value={formData.transactionId}
                                                    onChange={handleChange}
                                                    placeholder="e.g. UTR4123987654"
                                                    className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">Remarks (Optional)</label>
                                                <input
                                                    type="text"
                                                    name="paymentNotes"
                                                    value={formData.paymentNotes}
                                                    onChange={handleChange}
                                                    placeholder="Sender name / note"
                                                    className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Section 3: Administrator */}
                    <div className="border-t border-slate-100 pt-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                            <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-600" /> 3. Administrator (Director Account)
                            </h3>
                            <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">Primary Login</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Admin Name *</label>
                                <input
                                    type="text"
                                    name="adminName"
                                    required
                                    value={formData.adminName}
                                    onChange={handleChange}
                                    placeholder="e.g. Dr. Rajesh Sharma"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Admin Email *</label>
                                <input
                                    type="email"
                                    name="adminEmail"
                                    required
                                    value={formData.adminEmail}
                                    onChange={handleChange}
                                    placeholder="director@school.com"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Credentials &amp; Password</label>
                                <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3.5 py-2.5 text-[11px] text-indigo-900 font-medium flex items-center gap-2.5 min-h-[42px]">
                                    <KeyRound className="h-4 w-4 text-indigo-600 shrink-0" />
                                    <span>Official School ID &amp; Password will be auto-generated once Super Admin approves your request.</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-5 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                        <Link to="/" className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
                            <ArrowLeft className="h-4 w-4" /> Back to Home
                        </Link>
                        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                            <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Super Admin Verified Onboarding
                            </span>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-7 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting Request...
                                    </>
                                ) : isPaidPlanSelected && formData.submitUtrNow ? (
                                    <>
                                        <CreditCard className="h-4 w-4" /> Submit Request &amp; Payment
                                    </>
                                ) : (
                                    <>
                                        Submit Registration Request <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
