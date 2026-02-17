"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Receipt, PlusCircle } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-black/5">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Receipt className="w-5 h-5 text-foreground" />
          <span className="font-semibold text-sm tracking-wide uppercase">
            Outfit Receipts
          </span>
        </Link>
        <Link
          href="/create"
          className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full transition-colors ${
            pathname === "/create"
              ? "bg-foreground text-background"
              : "bg-black/5 hover:bg-black/10 text-foreground"
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Receipt</span>
        </Link>
      </div>
    </nav>
  );
}
