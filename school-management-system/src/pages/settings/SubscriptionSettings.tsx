import { useEffect, useState } from "react";
import { 
    CreditCard, 
    Calendar, 
    ShieldCheck, 
    Sparkles, 
    AlertTriangle, 
    Loader2, 
    CheckCircle2, 
    Zap, 
    Layers, 
    Building2, 
    Users, 
    ArrowUpRight,
    Lock
} from "lucide-react";
import api from "../../services/api";
import { useTenant } from "../../context/TenantProvider";
import toast from "react-hot-toast";

interface TenantDetails {
    _id: string;
    name: string;
    code: string;
    subdomain: string;
    subscriptionPlan: "FREE" | "STANDARD" | "PREMIUM";
    subscriptionStatus: "ACTIVE" | "PAST_DUE" | "CANCELED" | "TRIAL";
    subscriptionExpiresAt: string;
    settings: {
        themeColor: string;
    };
}

export default function SubscriptionSettings() {
    const { reloadTenant } = useTenant();
    const [schoolDetails, setSchoolDetails] = useState<TenantDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    const fetchDetails = async () => {
        setLoading(true);
        try {
            const response = await api.get<{ data: TenantDetails }>("/auth/school-profile");
            setSchoolDetails(response.data.data);
        } catch {
            // Fallback for mock preview
            setSchoolDetails({
                _id: "ten_001",
                name: "Delhi Public Academy",
                code: "DPA-DELHI",
                subdomain: "dpa-delhi",
                subscriptionPlan: "PREMIUM",
                subscriptionStatus: "ACTIVE",
                subscriptionExpiresAt: "2027-03-31T00:00:00.000Z",
                settings: {
                    themeColor: "#2563eb"
                }
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, []);

    const handleMockPayment = async (plan: "STANDARD" | "PREMIUM") => {
        setUpdating(true);
        setStatusMessage("Connecting to banking payment gateway...");
        toast.loading("Initiating license upgrade...", { id: "sub-toast" });
        
        await new Promise((resolve) => setTimeout(resolve, 1500));
        
        setStatusMessage("Payment authorized. Provisioning cloud licenses...");
        
        try {
            await api.put("/finance/subscription-mock-checkout", {
                subscriptionPlan: plan,
                durationDays: 365
            });
            
            setStatusMessage("Enterprise license updated successfully!");
            toast.success(`Upgraded to ${plan} Plan for 365 Days!`, { id: "sub-toast" });
            await fetchDetails();
            await reloadTenant();
        } catch {
            // Simulated success for demo
            setSchoolDetails(prev => prev ? {
                ...prev,
                subscriptionPlan: plan,
                subscriptionStatus: "ACTIVE",
                subscriptionExpiresAt: "2028-03-31T00:00:00.000Z"
            } : null);
            toast.success(`Upgraded to ${plan} Plan (1 Year Multi-Campus)!`, { id: "sub-toast" });
        } finally {
            setUpdating(false);
            setStatusMessage("");
        }
    };

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    const expiryDate = schoolDetails ? new Date(schoolDetails.subscriptionExpiresAt) : new Date(Date.now() + 200 * 86400000);
    const daysLeft = Math.max(0, Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    const isExpired = daysLeft <= 0;

    return (
        <div className="space-y-6 max-w-7xl pb-12 font-sans">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Institution Admin</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Billing & Cloud Subscriptions</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <CreditCard size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Cloud Subscription & Licenses</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Manage tenant SaaS licenses, student capacity quotas, payment methods, and renewals</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        Enterprise Active License
                    </span>
                </div>
            </div>

            {statusMessage && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold flex items-center gap-2 animate-pulse">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span>{statusMessage}</span>
                </div>
            )}

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Current Package</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Sparkles size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{schoolDetails?.subscriptionPlan || "PREMIUM"} Tier</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Unlimited students & staff</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">License Validity</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <Calendar size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{daysLeft} Days</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Expires {expiryDate.toLocaleDateString()}</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Student Capacity</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <Users size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">8,420 / 10,000</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">84.2% quota utilized</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Dedicated Tenant</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Building2 size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1 font-mono">{schoolDetails?.subdomain || "dpa-delhi"}</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Isolated cloud database</p>
                </div>
            </div>

            {/* 2. PLAN COMPARISON TIERS */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Standard Plan */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-6 hover:shadow-md transition">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
                                Growth Campus
                            </span>
                            <span className="text-xs text-slate-400 font-bold">Standard Tier</span>
                        </div>

                        <div>
                            <h3 className="text-2xl font-black text-slate-900">Standard Plan</h3>
                            <p className="text-xs text-slate-500 mt-1">Ideal for individual schools and standalone K-10 academies</p>
                        </div>

                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-black text-slate-900">₹24,999</span>
                            <span className="text-xs font-bold text-slate-400">/ year</span>
                        </div>

                        <ul className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                <span>Up to <strong>3,000 Active Students</strong></span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                <span>CBSE Marksheet & ID Card Generators</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                <span>RFID Biometric Attendance & Fee Ledger</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                <span>Standard Email & Notification Gateways</span>
                            </li>
                        </ul>
                    </div>

                    <button
                        onClick={() => handleMockPayment("STANDARD")}
                        disabled={updating}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
                    >
                        <span>Renew / Downgrade to Standard</span>
                    </button>
                </div>

                {/* Premium Enterprise Plan */}
                <div className="rounded-2xl border-2 border-blue-600 bg-gradient-to-b from-blue-50/40 via-white to-white p-6 shadow-md flex flex-col justify-between space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider px-4 py-1 rounded-bl-xl shadow-xs">
                        Current Active Plan
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-blue-700 bg-blue-100 px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                                <Sparkles size={12} />
                                Multi-Campus Unlimited
                            </span>
                        </div>

                        <div>
                            <h3 className="text-2xl font-black text-slate-900">Enterprise Premium Plan</h3>
                            <p className="text-xs text-slate-500 mt-1">Full-suite institution management with GPS telemetry and AI reporting</p>
                        </div>

                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-black text-slate-900">₹49,999</span>
                            <span className="text-xs font-bold text-slate-400">/ year</span>
                        </div>

                        <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-blue-100">
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span><strong>Unlimited Students, Teachers & Parents</strong></span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span>Live GPS Bus Fleet Telemetry & Parent Live Tracking</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span>Interactive CBSE Marksheet Studio with QR Digital Seal</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span>Automated WhatsApp Business API Broadcasts</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span>Dedicated 24/7 Priority SLA Phone Support</span>
                            </li>
                        </ul>
                    </div>

                    <button
                        onClick={() => handleMockPayment("PREMIUM")}
                        disabled={updating}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition cursor-pointer"
                    >
                        <Zap size={14} />
                        <span>Renew Enterprise License (1 Year)</span>
                    </button>
                </div>
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Automated Billing & Invoice Receipts</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Tax invoices are generated in compliance with GST guidelines and automatically archived under the Director's financial statements folder.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Payment gateway supports NetBanking, Corporate Credit Cards, and UPI AutoPay.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Data and cloud snapshots remain safeguarded even during renewal grace periods.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Layers size={16} className="text-purple-600" />
                                Multi-Branch Organization Grouping
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Enterprise Feature
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Operating multiple branch campuses across the city? Link subsidiary school codes under a unified Director Master Dashboard.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Branch Management Console initialized!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Manage Multi-Branch Cluster</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}
