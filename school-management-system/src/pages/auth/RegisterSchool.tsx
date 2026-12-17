import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Building2, User, Key, CheckCircle, ArrowRight, Loader2, ShieldCheck, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import logoImg from "../../assets/nexora-logo.png";

export default function RegisterSchool() {
    const [formData, setFormData] = useState({
        name: "",
        subdomain: "",
        email: "",
        phone: "",
        address: "",
        adminName: "",
        adminEmail: "",
        adminPassword: "",
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [registeredSubdomain, setRegisteredSubdomain] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await api.post("/auth/register-school", formData);
            const sub = formData.subdomain.toLowerCase();
            localStorage.setItem("tenantSubdomain", sub);
            setRegisteredSubdomain(sub);
            setSuccess(true);
        } catch (err: unknown) {
            console.error("Registration error:", err);
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || "Something went wrong during registration. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getTenantRedirectionUrl = () => {
        const hostname = window.location.hostname.toLowerCase();
        const port = window.location.port ? `:${window.location.port}` : "";
        if (hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".lvh.me")) {
            return `${window.location.protocol}//${registeredSubdomain}.lvh.me${port}/login`;
        }
        return "/login";
    };

    const getWorkspaceDisplayUrl = () => {
        const hostname = window.location.hostname.toLowerCase();
        if (hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".lvh.me")) {
            return `${registeredSubdomain}.lvh.me`;
        }
        return `${window.location.origin}/login`;
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center px-4 sm:px-6 py-10">
                <div className="max-w-md w-full bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl sm:rounded-3xl text-center shadow-xl">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
                        <CheckCircle className="h-7 w-7" />
                    </div>
                    <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">School Registered!</h2>
                    <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                        Your campus workspace is ready. Default databases, settings, and the academic session have been provisioned.
                    </p>

                    <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">
                        <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Your Workspace URL</span>
                        <div className="mt-1 font-mono text-xs text-indigo-700 font-semibold select-all overflow-x-auto whitespace-nowrap">
                            {getWorkspaceDisplayUrl()}
                        </div>
                    </div>

                    <Link
                        to={getTenantRedirectionUrl().startsWith("http") ? "/login" : getTenantRedirectionUrl()}
                        onClick={(e) => {
                            const url = getTenantRedirectionUrl();
                            if (url.startsWith("http")) {
                                e.preventDefault();
                                window.location.href = url;
                            }
                        }}
                        className="mt-7 flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 py-3.5 text-sm font-bold text-white shadow-md transition cursor-pointer"
                    >
                        Go to Workspace Login <ArrowRight className="h-4 w-4" />
                    </Link>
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
                            className="h-10 sm:h-12 w-auto object-contain"
                        />
                    </Link>
                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                        Onboard Your School
                    </h1>
                    <p className="mt-2 text-slate-600 text-xs sm:text-sm max-w-md leading-relaxed">
                        Register your institution to activate your 14-day free trial workspace in under 2 minutes.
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
                                        onChange={handleChange}
                                        placeholder="dps"
                                        className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                                    />
                                    <span className="bg-slate-100 px-3 py-2.5 text-xs text-slate-600 font-semibold border-l border-slate-200 shrink-0">
                                        .lvh.me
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
                                    placeholder="+91 99999 88888"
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

                    {/* Section 2: Administrator */}
                    <div className="border-t border-slate-100 pt-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                            <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-600" /> 2. Administrator (Director Account)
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
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password *</label>
                                <div className="relative flex items-center">
                                    <input
                                        type="password"
                                        name="adminPassword"
                                        required
                                        value={formData.adminPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                                    />
                                    <Key className="absolute right-3 h-4 w-4 text-slate-400" />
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
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> AES-256 Encrypted
                            </span>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-7 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" /> Provisioning Workspace...
                                    </>
                                ) : (
                                    <>
                                        Register School <ArrowRight className="h-4 w-4" />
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
