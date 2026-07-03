"use client";

import { FILTERS } from "@/lib/theming";
import { FilterId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FilterSelector({
  value,
  onChange,
}: {
  value: FilterId;
  onChange: (id: FilterId) => void;
}) {
  return (
    <div>
      <p className="text-xs font-mono text-ink-soft mb-2 uppercase tracking-wide">Live filter</p>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onChange(filter.id)}
            aria-pressed={value === filter.id}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-colors",
              value === filter.id
                ? "border-brass bg-brass text-ink"
                : "border-brass/40 bg-cream-white text-ink hover:border-brass"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
