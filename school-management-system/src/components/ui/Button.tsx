import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: "primary" | "secondary" | "outline" | "danger";
    loading?: boolean;
    fullWidth?: boolean;
}

const Button = ({
    children,
    variant = "primary",
    loading = false,
    fullWidth = false,
    className = "",
    disabled,
    ...props
}: ButtonProps) => {
    const variants = {
        primary:
            "bg-blue-600 text-white hover:bg-blue-700 border border-blue-600",

        secondary:
            "bg-slate-800 text-white hover:bg-slate-900 border border-slate-800",

        outline:
            "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100",

        danger:
            "bg-red-600 text-white hover:bg-red-700 border border-red-600",
    };

    return (
        <button
            {...props}
            disabled={disabled || loading}
            className={`
        inline-flex items-center justify-center
        rounded-lg
        px-5 py-2.5
        text-sm
        font-semibold
        transition-all
        duration-200
        disabled:cursor-not-allowed
        disabled:opacity-60
        ${variants[variant]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
        >
            {loading ? "Loading..." : children}
        </button>
    );
};

export default Button;