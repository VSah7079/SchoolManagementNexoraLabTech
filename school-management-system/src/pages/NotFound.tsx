import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

const NotFoundPage = () => {
    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center px-4 sm:px-6 py-12">
            <div className="max-w-md w-full rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 text-center shadow-xl shadow-slate-200/50">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
                    <Compass className="h-7 w-7" />
                </div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">Error 404</p>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                    Page Not Found
                </h1>
                <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The page you requested does not exist or has been moved. Return to the main portal to continue.
                </p>
                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md hover:from-indigo-700 hover:to-blue-700 transition"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                    </Link>
                    <Link
                        to="/login"
                        className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 transition"
                    >
                        School Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;