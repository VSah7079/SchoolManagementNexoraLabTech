import { AlertTriangle, CreditCard, LogOut } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import logoImg from "../assets/nexora-logo.png";

export default function SubscriptionExpired() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const canRenew = user && ["DIRECTOR", "PRINCIPAL"].includes(user.role);

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center px-4 sm:px-6 py-10">
            <div className="max-w-md w-full bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl sm:rounded-3xl text-center shadow-xl shadow-slate-200/50">
                <img src={logoImg} alt="Nexora Lab Technologies" className="h-12 sm:h-14 w-auto object-contain mx-auto mb-5" />
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 border border-amber-200 text-amber-600">
                    <AlertTriangle className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Subscription Expired</h2>
                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                    Your school's subscription plan has expired. Access to dashboards, registers, and fee modules is currently paused.
                </p>
                <p className="mt-2 text-slate-500 text-xs">
                    Please ask your school Administrator or Director to sign in and renew the license.
                </p>

                <div className="mt-7 space-y-2.5">
                    {canRenew && (
                        <button
                            onClick={() => navigate("/settings/subscription")}
                            className="flex items-center justify-center gap-2 w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-3 text-sm font-bold text-white transition cursor-pointer shadow-sm"
                        >
                            <CreditCard className="h-4 w-4" /> Renew / Upgrade Subscription
                        </button>
                    )}
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-3 text-sm font-bold text-white transition cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" /> Sign Out / Go to Login
                    </button>
                </div>
            </div>
        </div>
    );
}
