import type { ReactNode } from "react";

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
}

const EmptyState = ({
    title,
    description,
    icon,
    action,
}: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center">
            {icon && (
                <div className="mb-4 text-slate-400">
                    {icon}
                </div>
            )}

            <h2 className="text-xl font-semibold text-slate-800">
                {title}
            </h2>

            {description && (
                <p className="mt-2 max-w-md text-sm text-slate-500">
                    {description}
                </p>
            )}

            {action && (
                <div className="mt-6">
                    {action}
                </div>
            )}
        </div>
    );
};

export default EmptyState;