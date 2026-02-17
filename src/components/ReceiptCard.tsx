"use client";

import { Receipt, ReceiptItem } from "@/lib/types";
import { formatPrice, formatDate, formatTime, generateBarcode } from "@/lib/utils";
import Image from "next/image";
import { useMemo, forwardRef } from "react";

interface ReceiptCardProps {
  receipt: Receipt & { items?: ReceiptItem[] };
  compact?: boolean;
  onClick?: () => void;
}

function DottedSeparator() {
  return <div className="receipt-dots w-full my-3" />;
}

function Barcode() {
  const bars = useMemo(() => generateBarcode(), []);
  return (
    <div className="flex items-end justify-center gap-0 mt-2">
      {bars.map((type, i) => (
        <span key={i} className={`barcode-bar ${type}`} />
      ))}
    </div>
  );
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const PAPER_VARIANTS = [
  `${basePath}/assets/receipt1.png`,
  `${basePath}/assets/receipt2.png`,
  `${basePath}/assets/receipt3.png`,
];

function getPaperVariant(id: string): string {
  const num = id.replace(/\D/g, "").slice(0, 6);
  const index = parseInt(num || "0", 10) % PAPER_VARIANTS.length;
  return PAPER_VARIANTS[index];
}

export const ReceiptCard = forwardRef<HTMLDivElement, ReceiptCardProps>(
  function ReceiptCard({ receipt, compact = false, onClick }, ref) {
    const items = receipt.items || [];
    const total = items.reduce((sum, item) => sum + item.price, 0);
    const paperSrc = receipt.id ? getPaperVariant(receipt.id) : PAPER_VARIANTS[0];

    return (
      <div
        ref={ref}
        className={`relative mt-8 ${onClick ? "cursor-pointer" : ""}`}
        onClick={onClick}
        style={{
          backgroundImage: `url(${paperSrc})`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          filter:
            "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.2)) drop-shadow(0 1px 1px rgba(0, 0, 0, 0.15))",
        }}
      >
        {/* Silver tape on top */}
        <img
          src={`${basePath}/assets/silver-tape.png`}
          alt=""
          className="absolute z-20 pointer-events-none select-none"
          style={{
            top: "-32px",
            left: "50%",
            transform: "translateX(-50%) rotate(-2deg)",
            width: compact ? "100px" : "150px",
          }}
          aria-hidden="true"
        />

        {/* Receipt content */}
        <div
          className={`relative z-10 ${compact ? "px-6 py-8" : "px-12 py-16"} text-receipt-text`}
          style={{ fontFamily: "var(--font-receipt), monospace" }}
        >
          {/* Header / Brand */}
          <div className="text-center">
            <h2
              className={`font-bold tracking-[0.2em] uppercase ${compact ? "text-lg" : "text-2xl"}`}
            >
              {receipt.header_text || "MY CLOSET"}
            </h2>
          </div>

          <DottedSeparator />

          {/* Cash Receipt Label */}
          <div className="text-center">
            <p
              className={`font-semibold tracking-wide ${compact ? "text-sm" : "text-lg"}`}
            >
              CASH RECEIPT
            </p>
            <p
              className={`text-receipt-muted ${compact ? "text-xs" : "text-sm"} mt-1`}
            >
              {formatDate(receipt.outfit_date)} &nbsp;{" "}
              {formatTime(receipt.created_at)}
            </p>
          </div>

          <DottedSeparator />

          {/* Outfit Photo */}
          {receipt.image_url && (
            <div
              className={`relative w-full ${compact ? "h-48" : "h-96"} bg-gray-100 overflow-hidden mx-auto ${compact ? "my-2" : "my-4"}`}
            >
              <Image
                src={receipt.image_url}
                alt="Outfit"
                fill
                className="object-cover"
                sizes={compact ? "200px" : "400px"}
              />
            </div>
          )}

          <DottedSeparator />

          {/* Items Table */}
          <div className={compact ? "text-xs" : "text-base"}>
            <div className="flex justify-between font-semibold mb-1">
              <span>Description</span>
              <span>Price</span>
            </div>
            {items.map((item, i) => (
              <div key={item.id || i} className="flex justify-between py-0.5">
                <span className="truncate mr-4">{item.description}</span>
                <span className="whitespace-nowrap">
                  {formatPrice(item.price)}
                </span>
              </div>
            ))}
          </div>

          <DottedSeparator />

          {/* Totals */}
          <div className={compact ? "text-xs" : "text-base"}>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-receipt-muted">
              <span>Cash</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-receipt-muted">
              <span>Change</span>
              <span>{formatPrice(0)}</span>
            </div>
          </div>

          <DottedSeparator />

          {/* Tagline */}
          <div className="text-center">
            <p
              className={`italic ${compact ? "text-xs" : "text-base"} font-medium`}
            >
              {receipt.tagline || "Looking good, feeling great"}
            </p>
            <p
              className={`${compact ? "text-xs" : "text-sm"} mt-1 text-receipt-muted`}
            >
              Thank you!
            </p>
          </div>

          {/* Barcode */}
          {!compact && <Barcode />}
          {!compact && (
            <p className="text-center text-[10px] text-receipt-muted mt-1">
              {receipt.id ? receipt.id.slice(0, 16).toUpperCase() : ""}
            </p>
          )}
        </div>
      </div>
    );
  }
);
