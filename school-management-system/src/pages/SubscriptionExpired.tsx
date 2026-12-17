import { AlertTriangle, LogOut } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function SubscriptionExpired() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center shadow-2xl relative overflow-hidden">
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-red-500/10 rounded-full blur-3xl"></div>
                <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto animate-bounce" />
                <h2 className="mt-6 text-3xl font-black tracking-tight text-white">Subscription Expired</h2>
                <p className="mt-4 text-slate-400 text-sm leading-relaxed">
                    Your school's subscription plan has expired. Access to dashboards, registers, and fee modules is currently locked.
                </p>
                <p className="mt-2 text-slate-500 text-xs">
                    Please ask your school Administrator or Director to log in and renew the license.
                </p>

                <button
                    onClick={handleLogout}
                    className="mt-8 flex items-center justify-center gap-2 w-full rounded-xl bg-slate-800 hover:bg-slate-750 py-3 text-sm font-bold text-white transition cursor-pointer"
                >
                    <LogOut className="h-4 w-4" /> Sign Out / Go to Login
                </button>
            </div>
        </div>
    );
}
