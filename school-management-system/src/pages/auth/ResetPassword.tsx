import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, CheckCircle2, ArrowRight } from "lucide-react";
import logoImg from "../../assets/nexora-logo.png";

const ResetPassword = () => {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
        }, 1500);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                {/* Header */}
                <div className="text-center">
                    <Link to="/" className="mb-4 inline-flex hover:opacity-90 transition-opacity">
                        <img src={logoImg} alt="Nexora Lab Technologies" className="h-12 sm:h-14 w-auto object-contain" />
                    </Link>
                    <div className="mx-auto h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                        <Lock size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Reset Account Password</h2>
                    <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                        Please specify a new security password to regain access to the school management system dashboard.
                    </p>
                </div>

                {submitted ? (
                    <div className="space-y-6">
                        <div className="rounded-xl border border-green-200 bg-green-50/50 p-5 flex items-start gap-3">
                            <CheckCircle2 size={20} className="text-green-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-xs font-bold text-green-800">Password Updated</h4>
                                <p className="text-xs text-green-700/90 leading-relaxed">
                                    Your account password has been updated successfully. You can now use the new credentials to login.
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/login"
                            className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                        >
                            <span>Proceed to Login</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                ) : (
                    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                        {error && (
                            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xxs font-semibold text-red-700 animate-in fade-in duration-200">
                                {error}
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                <Lock size={13} className="text-slate-400" />
                                New Password
                            </label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                <Lock size={13} className="text-slate-400" />
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
                        >
                            <span>{loading ? "Updating..." : "Update Password"}</span>
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;