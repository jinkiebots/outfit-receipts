"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "@/components/ImageUpload";
import { ItemForm } from "@/components/ItemForm";
import { ReceiptCard } from "@/components/ReceiptCard";
import { createReceipt } from "@/lib/actions";
import { showToast } from "@/components/Toast";
import { Loader2 } from "lucide-react";

export default function CreatePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outfitDate, setOutfitDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [headerText, setHeaderText] = useState("MY CLOSET");
  const [tagline, setTagline] = useState("Looking good, feeling great");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<{ description: string; price: number }[]>([
    { description: "", price: 0 },
  ]);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  const previewReceipt = {
    id: "preview",
    created_at: new Date().toISOString(),
    outfit_date: outfitDate,
    image_url: previewUrl || "",
    header_text: headerText,
    tagline,
    total,
    notes,
    items: items
      .filter((item) => item.description)
      .map((item, i) => ({
        id: `preview-${i}`,
        receipt_id: "preview",
        description: item.description,
        price: item.price,
        sort_order: i,
      })),
  };

  const handleSubmit = () => {
    if (!imageFile) {
      showToast("Please upload an outfit photo", "error");
      return;
    }
    if (!items.some((item) => item.description.trim())) {
      showToast("Please add at least one clothing item", "error");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.set("image", imageFile);
      formData.set("outfit_date", outfitDate);
      formData.set("header_text", headerText);
      formData.set("tagline", tagline);
      formData.set("notes", notes);
      formData.set(
        "items",
        JSON.stringify(items.filter((item) => item.description.trim()))
      );

      const id = await createReceipt(formData);
      if (id) {
        showToast("Receipt created!");
        router.push(`/receipt?id=${id}`);
      } else {
        showToast("Failed to create receipt", "error");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
      {/* Form Side */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Receipt</h1>
          <p className="text-sm text-foreground/50 mt-1">
            Upload your outfit photo and add the details.
          </p>
        </div>

        {/* Image Upload */}
        <ImageUpload
          onImageSelect={(file, url) => {
            setImageFile(file);
            setPreviewUrl(url);
          }}
          previewUrl={previewUrl}
          onClear={() => {
            setImageFile(null);
            setPreviewUrl(null);
          }}
        />

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Outfit Date
          </label>
          <input
            type="date"
            value={outfitDate}
            onChange={(e) => setOutfitDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
          />
        </div>

        {/* Header Text */}
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Brand / Header
          </label>
          <input
            type="text"
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
            placeholder="MY CLOSET"
            className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-foreground/30"
          />
        </div>

        {/* Items */}
        <ItemForm items={items} onChange={setItems} />

        {/* Tagline */}
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Tagline
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Looking good, feeling great"
            className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-foreground/30"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any notes about this outfit..."
            rows={2}
            className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-foreground/30 resize-none"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isPending}
          className="w-full py-3 bg-foreground text-background rounded-full text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating...
            </>
          ) : (
            "Create Receipt"
          )}
        </button>
      </div>

      {/* Live Preview Side */}
      <div className="hidden lg:block">
        <div className="sticky top-20">
          <p className="text-sm font-medium text-foreground/50 mb-4">
            Live Preview
          </p>
          <div className="max-w-[280px] mx-auto">
            <ReceiptCard receipt={previewReceipt} />
          </div>
        </div>
      </div>
    </div>
  );
}
