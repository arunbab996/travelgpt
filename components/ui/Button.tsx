"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center font-mono tracking-wider uppercase transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 rounded-full";

    const variants = {
      primary:   "bg-accent text-white hover:brightness-110 shadow-sm",
      secondary: "border border-border text-secondary hover:border-accent/50 hover:text-primary bg-surface",
      ghost:     "text-secondary hover:text-primary",
      danger:    "border border-red-300 text-red-600 hover:border-red-400",
    };

    const sizes = {
      sm: "text-[10px] px-4 py-2",
      md: "text-[11px] px-5 py-2.5",
      lg: "text-xs px-8 py-3.5",
    };

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
            <span>Generating...</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
