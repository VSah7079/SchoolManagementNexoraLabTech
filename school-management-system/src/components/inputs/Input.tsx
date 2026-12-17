import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

const Input = ({ label, error, ...props }: InputProps) => {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
                {label}
            </label>

            <input
                {...props}
                className={`w-full rounded-lg border px-4 py-3 outline-none transition-all duration-200
        ${error
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-blue-600"
                    }`}
            />

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;