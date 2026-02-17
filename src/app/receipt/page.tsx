"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getReceipt } from "@/lib/actions";
import { ReceiptDetail } from "@/components/ReceiptDetail";
import { ReceiptWithItems } from "@/lib/types";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

function ReceiptContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [receipt, setReceipt] = useState<ReceiptWithItems | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    getReceipt(id).then((data) => {
      setReceipt(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="max-w-sm mx-auto">
          <div className="h-[600px] bg-black/5 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h2 className="text-lg font-semibold text-foreground/70">
          Receipt not found
        </h2>
        <p className="text-sm text-foreground/40 mt-1 mb-6">
          This receipt may have been deleted.
        </p>
        <Link
          href="/"
          className="flex items-center gap-1.5 px-6 py-2.5 bg-foreground text-background rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Collection
        </Link>
      </div>
    );
  }

  return <ReceiptDetail receipt={receipt} />;
}

export default function ReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto">
          <div className="max-w-sm mx-auto">
            <div className="h-[600px] bg-black/5 rounded animate-pulse" />
          </div>
        </div>
      }
    >
      <ReceiptContent />
    </Suspense>
  );
}
