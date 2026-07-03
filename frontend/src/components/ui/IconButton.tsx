"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, active, label, ...props }, ref) => {
    return (
      <button
        ref={ref}
        aria-label={label}
        title={label}
        className={cn(
          "h-11 w-11 rounded-full flex items-center justify-center border-2 transition-colors duration-150",
          active
            ? "bg-curtain border-curtain text-cream-white"
            : "bg-cream-white/80 border-brass/40 text-ink hover:border-curtain hover:text-curtain",
          className
        )}
        {...props}
      />
    );
  }
);
IconButton.displayName = "IconButton";
