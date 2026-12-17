import { type LucideIcon } from "lucide-react";
import useAuth from "../../hooks/useAuth";

interface SkeletonPageProps {
    title: string;
    description: string;
    icon: LucideIcon;
}

const SkeletonPage = ({ title, description, icon: Icon }: SkeletonPageProps) => {
    const { user } = useAuth();
    const roleLabel = user?.role ? user.role.split("_").map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(" ") : "Director";

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                {roleLabel} / {title}
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Icon size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
                        <p className="text-sm text-slate-500">{description}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer">
                        Export
                    </button>
                    <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition cursor-pointer">
                        Add New
                    </button>
                </div>
            </div>

            {/* Content Placeholders */}
            <div className="grid gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500">Total Records</h3>
                    <p className="mt-2 text-3xl font-bold text-slate-800">1,240</p>
                    <span className="text-xs text-green-500 mt-1 inline-block">↑ 12% increase</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500">Active Items</h3>
                    <p className="mt-2 text-3xl font-bold text-slate-800">1,180</p>
                    <span className="text-xs text-slate-500 mt-1 inline-block">95% completion</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500">Action Required</h3>
                    <p className="mt-2 text-3xl font-bold text-amber-500">14</p>
                    <span className="text-xs text-amber-500 mt-1 inline-block">Requires review</span>
                </div>
            </div>

            {/* Table Mock */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="font-semibold text-slate-800">Recent Records</h3>
                </div>
                <div className="p-8 text-center text-slate-400">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-3">
                        <Icon size={20} />
                    </div>
                    <p className="font-medium text-slate-600">No data loaded yet</p>
                    <p className="text-sm text-slate-400 mt-1">This module is currently in planning and development status.</p>
                </div>
            </div>
        </div>
    );
};

export default SkeletonPage;
