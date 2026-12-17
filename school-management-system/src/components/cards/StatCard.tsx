import type { ReactNode } from "react";

interface StatCardProps {
    title: string;
    value: string | number;
    icon?: ReactNode;
    description?: string;
}

const StatCard = ({
    title,
    value,
    icon,
    description,
}: StatCardProps) => {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">
                        {title}
                    </h3>

                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                        {value}
                    </h2>

                    {description && (
                        <p className="mt-2 text-sm text-slate-500">
                            {description}
                        </p>
                    )}
                </div>

                {icon && (
                    <div className="rounded-lg bg-slate-100 p-3">
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatCard;