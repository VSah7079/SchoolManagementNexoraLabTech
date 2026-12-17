import { type FormEvent, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { login as loginApi } from "../../services/auth.service";
import { Mail, Lock, Eye, EyeOff, ShieldAlert, Compass, UserCheck, Briefcase, GraduationCap, Users } from "lucide-react";
import logoImg from "../../assets/nexora-logo.png";

const DEMO_ACCOUNTS = [
    { role: "SUPER_ADMIN", label: "Super Admin", email: "superadmin@school.com", icon: ShieldAlert, color: "bg-red-50 text-red-700 hover:bg-red-100/70 border-red-200" },
    { role: "DIRECTOR", label: "Director", email: "director@school.com", icon: Compass, color: "bg-blue-50 text-blue-700 hover:bg-blue-100/70 border-blue-200" },
    { role: "PRINCIPAL", label: "Principal", email: "principal@school.com", icon: UserCheck, color: "bg-purple-50 text-purple-700 hover:bg-purple-100/70 border-purple-200" },
    { role: "TEACHER", label: "Teacher", email: "teacher@school.com", icon: Briefcase, color: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70 border-emerald-200" },
    { role: "STUDENT", label: "Student", email: "student@school.com", icon: GraduationCap, color: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100/70 border-indigo-200" },
    { role: "PARENT", label: "Parent", email: "parent@school.com", icon: Users, color: "bg-amber-50 text-amber-700 hover:bg-amber-100/70 border-amber-200" }
];

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const isSessionExpired = searchParams.get("expired") === "1";

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState(() =>
        isSessionExpired ? "Your session has expired. Please sign in again." : ""
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));

        setErrors((prev) => ({
            ...prev,
            [e.target.name]: "",
        }));
        setApiError("");
    };

    const validate = () => {
        const newErrors = {
            email: "",
            password: "",
        };

        let isValid = true;

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
            isValid = false;
        }

        if (!formData.password.trim()) {
            newErrors.password = "Password is required";
            isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setApiError("");

        if (!validate()) return;

        setLoading(true);
        try {
            const data = await loginApi({
                email: formData.email,
                password: formData.password,
            });

            // Persist resolved school subdomain if returned (for fallback domainless routing in development)
            if (data.school?.subdomain) {
                localStorage.setItem("tenantSubdomain", data.school.subdomain);
            } else if (data.user.role === "SUPER_ADMIN") {
                localStorage.removeItem("tenantSubdomain");
            }

            login(data.token, data.user);

            // Redirect based on role
            if (data.user.role === "SUPER_ADMIN") {
                navigate("/super-admin");
            } else {
                navigate("/dashboard");
            }
        } catch (err: unknown) {
            console.error("Login failure:", err);
            const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
            const errMsg = axiosErr.response?.data?.message || axiosErr.message || "Invalid email or password";
            setApiError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleDemoSelect = (email: string) => {
        setFormData({
            email,
            password: "password123"
        });
        setErrors({
            email: "",
            password: ""
        });
        setApiError("");
    };

    const getWelcomeText = () => {
        const acc = DEMO_ACCOUNTS.find(a => a.email === formData.email);
        return acc ? `Welcome Back, ${acc.label}` : "Welcome Back";
    };

    const getWelcomeSubtext = () => {
        const acc = DEMO_ACCOUNTS.find(a => a.email === formData.email);
        return acc ? `Sign in to access your ${acc.label.toLowerCase()} workspace` : "Sign in to access your school workspace";
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-xl border border-slate-200 shadow-sm animate-in fade-in duration-200">
                {/* Logo */}
                <div className="text-center flex flex-col items-center justify-center">
                    <img
                        src={logoImg}
                        alt="Nexora Lab Technologies Logo"
                        className="h-10 sm:h-12 w-auto object-contain mb-3 mt-1"
                    />
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{getWelcomeText()}</h2>
                    <p className="mt-2 text-xs text-slate-500">{getWelcomeSubtext()}</p>
                </div>

                {apiError && (
                    <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xxs font-semibold text-red-700 animate-in fade-in duration-150">
                        {apiError}
                    </div>
                )}

                <form className="space-y-5" onSubmit={handleSubmit}>
                    {/* Email Input */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                            <Mail size={13} className="text-slate-400" />
                            Email Address
                        </label>
                        <input
                            name="email"
                            type="email"
                            placeholder="director@school.com"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 outline-none transition ${errors.email ? "border-red-300 focus:border-red-500" : "border-slate-300 focus:border-blue-600"
                                }`}
                        />
                        {errors.email && (
                            <p className="text-xxs font-semibold text-red-500 mt-1">{errors.email}</p>
                        )}
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                <Lock size={13} className="text-slate-400" />
                                Password
                            </label>
                            <Link
                                to="/forgot-password"
                                className="text-xxs font-bold text-blue-600 hover:text-blue-700 transition"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                className={`w-full rounded-lg border pl-3 pr-10 py-2.5 text-sm text-slate-800 outline-none transition ${errors.password ? "border-red-300 focus:border-red-500" : "border-slate-300 focus:border-blue-600"
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-xxs font-semibold text-red-500 mt-1">{errors.password}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
                    >
                        <span>{loading ? "Authenticating..." : "Login to Platform"}</span>
                    </button>
                </form>

                {/* Quick Demo Sign-in Helper */}
                <div className="pt-4 border-t border-slate-200 mt-2">
                    <p className="text-xxs font-bold text-slate-400 uppercase tracking-widest text-center mb-3">Quick Demo Sign-in</p>
                    <div className="grid grid-cols-2 gap-2">
                        {DEMO_ACCOUNTS.map((acc) => {
                            const Icon = acc.icon;
                            const isSelected = formData.email === acc.email;
                            return (
                                <button
                                    key={acc.role}
                                    type="button"
                                    onClick={() => handleDemoSelect(acc.email)}
                                    className={`flex items-center gap-2 border rounded-lg px-2.5 py-1.5 text-xxs font-semibold transition cursor-pointer ${acc.color} ${isSelected ? "ring-2 ring-blue-600/30 font-bold" : ""
                                        }`}
                                >
                                    <Icon size={14} className="shrink-0" />
                                    <span className="truncate">{acc.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;