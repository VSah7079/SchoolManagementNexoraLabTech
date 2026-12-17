import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import logoImg from "../../assets/nexora-logo.png";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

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
                        <Mail size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Forgot Password</h2>
                    <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                        Enter your registered email address below, and we'll send you instructions to reset your account credentials.
                    </p>
                </div>

                {submitted ? (
                    <div className="space-y-6">
                        <div className="rounded-xl border border-green-200 bg-green-50/50 p-5 flex items-start gap-3">
                            <CheckCircle2 size={20} className="text-green-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-xs font-bold text-green-800">Email Dispatched</h4>
                                <p className="text-xs text-green-700/90 leading-relaxed">
                                    We've sent a password reset link to <span className="font-bold">{email}</span>. Please verify your spam folder if it doesn't arrive within a few minutes.
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/login"
                            className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                        >
                            <ArrowLeft size={14} />
                            <span>Return to Login</span>
                        </Link>
                    </div>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                <Mail size={13} className="text-slate-400" />
                                Email Address
                            </label>
                            <input
                                type="email"
                                placeholder="director@school.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
                            >
                                <span>{loading ? "Requesting..." : "Send Reset Instructions"}</span>
                            </button>

                            <Link
                                to="/login"
                                className="flex items-center justify-center gap-1 text-xxs font-bold text-slate-500 hover:text-slate-800 transition"
                            >
                                <ArrowLeft size={12} />
                                <span>Back to login</span>
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;