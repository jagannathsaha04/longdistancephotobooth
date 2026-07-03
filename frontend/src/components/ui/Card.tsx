import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-cream-white/90 border border-brass/40 rounded-[var(--radius-booth)] shadow-[var(--shadow-soft)] backdrop-blur-sm",
        className
      )}
      {...props}
    />
  );
}
