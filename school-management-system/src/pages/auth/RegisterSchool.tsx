import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Building2, User, Key, CheckCircle, ArrowRight, Loader2 } from "lucide-react";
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
            setRegisteredSubdomain(formData.subdomain.toLowerCase());
            setSuccess(true);
        } catch (err: any) {
            console.error("Registration error:", err);
            setError(err.response?.data?.message || "Something went wrong during registration. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Calculate fully qualified local URL for subdomain redirection
    const getTenantRedirectionUrl = () => {
        const port = window.location.port ? `:${window.location.port}` : "";
        // In local dev, use lvh.me which points to 127.0.0.1
        return `${window.location.protocol}//${registeredSubdomain}.lvh.me${port}/login`;
    };

    if (success) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
                <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl"></div>
                    <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto" />
                    <h2 className="mt-6 text-3xl font-black tracking-tight">School Registered!</h2>
                    <p className="mt-4 text-slate-400 text-sm leading-relaxed">
                        Your tenant workspace has been successfully created. We've seeded default databases, settings, and academic years.
                    </p>

                    <div className="mt-6 p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-left">
                        <span className="text-xs text-slate-500 uppercase font-black tracking-wider">Your Workspace URL</span>
                        <div className="mt-1 font-mono text-xs text-blue-450 select-all overflow-x-auto whitespace-nowrap">
                            {registeredSubdomain}.lvh.me
                        </div>
                    </div>

                    <a
                        href={getTenantRedirectionUrl()}
                        className="mt-8 flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-650 hover:from-emerald-500 hover:to-teal-550 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-650/20 transition cursor-pointer"
                    >
                        Go to Workspace Login <ArrowRight className="h-4 w-4" />
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white py-12 px-6 flex flex-col justify-center max-w-4xl mx-auto">
            <div className="text-center mb-8 flex flex-col items-center justify-center">
                <div className="bg-white py-2 px-4 rounded-xl shadow-md mb-4 flex items-center justify-center">
                    <img 
                        src={logoImg} 
                        alt="Nexora Lab Technologies Logo" 
                        className="h-9 sm:h-11 w-auto object-contain" 
                    />
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Onboard Your School</h1>
                <p className="mt-2 text-slate-400 text-sm">Register your institution to activate your trial dashboard instantly.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl space-y-8">
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                        {error}
                    </div>
                )}

                {/* Section 1: School Identity */}
                <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <Building2 className="h-4 w-4 text-blue-500" /> 1. School Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">School Name</label>
                            <input
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Delhi Public School"
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Subdomain URL Prefix</label>
                            <div className="flex items-center rounded-xl bg-slate-950 border border-slate-800 focus-within:border-blue-500 transition overflow-hidden">
                                <input
                                    type="text"
                                    name="subdomain"
                                    required
                                    value={formData.subdomain}
                                    onChange={handleChange}
                                    placeholder="dps"
                                    className="flex-1 bg-transparent px-4 py-3 text-sm text-white focus:outline-none"
                                />
                                <span className="bg-slate-850 px-4 py-3 text-xs text-slate-400 font-bold border-l border-slate-800">
                                    .lvh.me
                                </span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">School Email</label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="info@school.com"
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">School Phone</label>
                            <input
                                type="text"
                                name="phone"
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+91 99999 88888"
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">School Address</label>
                            <textarea
                                name="address"
                                required
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Full street address..."
                                rows={2}
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* Section 2: Administrator */}
                <div className="border-t border-slate-800/60 pt-6">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <User className="h-4 w-4 text-indigo-500" /> 2. Administrator (Director Account)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Admin Name</label>
                            <input
                                type="text"
                                name="adminName"
                                required
                                value={formData.adminName}
                                onChange={handleChange}
                                placeholder="e.g. Dr. Alok Sen"
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Admin Email</label>
                            <input
                                type="email"
                                name="adminEmail"
                                required
                                value={formData.adminEmail}
                                onChange={handleChange}
                                placeholder="director@school.com"
                                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Password</label>
                            <div className="relative flex items-center">
                                <input
                                    type="password"
                                    name="adminPassword"
                                    required
                                    value={formData.adminPassword}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl bg-slate-950 border border-slate-800 pl-4 pr-10 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                                />
                                <Key className="absolute right-3 h-4 w-4 text-slate-500" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-slate-800/60">
                    <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-white transition">
                        Back to Home
                    </Link>
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-blue-600 hover:bg-blue-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
            </form>
        </div>
    );
}
