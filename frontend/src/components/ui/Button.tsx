"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-curtain text-cream-white shadow-[0_10px_25px_-8px_rgba(142,42,34,0.6)] hover:bg-curtain-dark active:scale-[0.97]",
  secondary:
    "bg-brass text-ink shadow-[0_10px_25px_-8px_rgba(199,154,69,0.55)] hover:bg-brass-light active:scale-[0.97]",
  outline:
    "bg-transparent border-2 border-ink/20 text-ink hover:border-curtain hover:text-curtain",
  ghost: "bg-transparent text-ink hover:bg-ink/5",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-sm rounded-full",
  md: "px-6 py-3 text-base rounded-full",
  lg: "px-9 py-4 text-lg rounded-full",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "font-body font-semibold transition-all duration-200 ease-out inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
