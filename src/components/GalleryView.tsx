"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Receipt, TimeGrouping } from "@/lib/types";
import { ReceiptCard } from "./ReceiptCard";
import { TimeGroupTabs } from "./TimeGroupTabs";
import { groupReceiptsByTime } from "@/lib/utils";
import { Search, Plus, Receipt as ReceiptIcon } from "lucide-react";
import Link from "next/link";

interface GalleryViewProps {
  receipts: Receipt[];
}

export function GalleryView({ receipts }: GalleryViewProps) {
  const router = useRouter();
  const [grouping, setGrouping] = useState<TimeGrouping>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return receipts;
    const q = search.toLowerCase();
    return receipts.filter((r) => {
      const itemMatch = r.items?.some((item) =>
        item.description.toLowerCase().includes(q)
      );
      const headerMatch = r.header_text?.toLowerCase().includes(q);
      const dateMatch = r.outfit_date?.includes(q);
      return itemMatch || headerMatch || dateMatch;
    });
  }, [receipts, search]);

  const grouped = useMemo(
    () => groupReceiptsByTime(filtered, grouping),
    [filtered, grouping]
  );

  if (receipts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-4">
          <ReceiptIcon className="w-8 h-8 text-foreground/20" />
        </div>
        <h2 className="text-lg font-semibold text-foreground/70">
          No receipts yet
        </h2>
        <p className="text-sm text-foreground/40 mt-1 mb-6 max-w-xs">
          Create your first outfit receipt to start building your collection.
        </p>
        <Link
          href="/create"
          className="px-6 py-2.5 bg-foreground text-background rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Create First Receipt
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Collection</h1>
          <p className="text-sm text-foreground/50 mt-0.5">
            {receipts.length} receipt{receipts.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Time Group Tabs */}
      <TimeGroupTabs active={grouping} onChange={setGrouping} />

      {/* Grouped Receipts */}
      {grouped.map((group) => (
        <div key={group.label}>
          {grouping !== "all" && (
            <h3 className="text-sm font-semibold text-foreground/50 uppercase tracking-wide mb-4">
              {group.label}
            </h3>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {group.receipts.map((receipt) => (
              <div
                key={receipt.id}
                className="transition-transform hover:scale-[1.02]"
              >
                <ReceiptCard
                  receipt={receipt}
                  compact
                  onClick={() => router.push(`/receipt?id=${receipt.id}`)}
                />
              </div>
            ))}
            {/* Add new receipt button */}
            <Link
              href="/create"
              className="mt-8 flex items-center justify-center border-2 border-dashed border-black/15 rounded-lg hover:border-black/30 hover:bg-black/[0.02] transition-colors"
              style={{ minHeight: "200px" }}
            >
              <Plus className="w-10 h-10 text-foreground/20" />
            </Link>
          </div>
        </div>
      ))}

      {filtered.length === 0 && search && (
        <div className="text-center py-12">
          <p className="text-sm text-foreground/40">
            No receipts match &quot;{search}&quot;
          </p>
        </div>
      )}
    </div>
  );
}
