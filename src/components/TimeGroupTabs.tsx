"use client";

import { TimeGrouping } from "@/lib/types";

interface TimeGroupTabsProps {
  active: TimeGrouping;
  onChange: (grouping: TimeGrouping) => void;
}

const tabs: { value: TimeGrouping; label: string }[] = [
  { value: "all", label: "All" },
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export function TimeGroupTabs({ active, onChange }: TimeGroupTabsProps) {
  return (
    <div className="flex gap-1 bg-black/5 rounded-full p-1 w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all ${
            active === tab.value
              ? "bg-foreground text-background shadow-sm"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
