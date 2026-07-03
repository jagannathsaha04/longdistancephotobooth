"use client";

import { THEMES } from "@/lib/theming";
import { ThemeId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ThemeSelector({
  value,
  onChange,
}: {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
}) {
  return (
    <div>
      <p className="text-xs font-mono text-ink-soft mb-2 uppercase tracking-wide">Theme</p>
      <div className="flex flex-wrap gap-2">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            onClick={() => onChange(theme.id)}
            aria-pressed={value === theme.id}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-colors",
              value === theme.id
                ? "border-curtain bg-curtain text-cream-white"
                : "border-brass/40 bg-cream-white text-ink hover:border-curtain"
            )}
          >
            {theme.label}
          </button>
        ))}
      </div>
    </div>
  );
}
