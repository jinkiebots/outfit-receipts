"use client";

import { useEffect, useState } from "react";
import { getReceipts } from "@/lib/actions";
import { GalleryView } from "@/components/GalleryView";
import { Receipt } from "@/lib/types";

export default function HomePage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReceipts().then((data) => {
      setReceipts(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-40 bg-black/5 rounded animate-pulse" />
        <div className="h-9 w-56 bg-black/5 rounded-full animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 bg-black/5 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return <GalleryView receipts={receipts} />;
}
