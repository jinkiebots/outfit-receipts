"use client";

import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ReceiptWithItems } from "@/lib/types";
import { ReceiptCard } from "./ReceiptCard";
import { ItemForm } from "./ItemForm";
import { ImageUpload } from "./ImageUpload";
import { updateReceipt, deleteReceipt } from "@/lib/actions";
import { showToast } from "./Toast";
import { toPng } from "html-to-image";
import {
  Download,
  Pencil,
  Trash2,
  ArrowLeft,
  Loader2,
  X,
  Check,
} from "lucide-react";
import Link from "next/link";

interface ReceiptDetailProps {
  receipt: ReceiptWithItems;
}

export function ReceiptDetail({ receipt }: ReceiptDetailProps) {
  const router = useRouter();
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit state
  const [outfitDate, setOutfitDate] = useState(receipt.outfit_date);
  const [headerText, setHeaderText] = useState(receipt.header_text);
  const [tagline, setTagline] = useState(receipt.tagline);
  const [notes, setNotes] = useState(receipt.notes || "");
  const [items, setItems] = useState(
    receipt.items.map((item) => ({
      description: item.description,
      price: item.price,
    }))
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleExport = async () => {
    if (!receiptRef.current) return;
    try {
      const dataUrl = await toPng(receiptRef.current, {
        backgroundColor: "transparent",
        pixelRatio: 3,
      });
      const link = document.createElement("a");
      link.download = `outfit-receipt-${receipt.outfit_date}.png`;
      link.href = dataUrl;
      link.click();
      showToast("Receipt exported!");
    } catch {
      showToast("Failed to export receipt", "error");
    }
  };

  const handleSave = () => {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("outfit_date", outfitDate);
      formData.set("header_text", headerText);
      formData.set("tagline", tagline);
      formData.set("notes", notes);
      formData.set(
        "items",
        JSON.stringify(items.filter((item) => item.description.trim()))
      );
      if (imageFile) {
        formData.set("image", imageFile);
      }

      const success = await updateReceipt(receipt.id, formData);
      if (success) {
        showToast("Receipt updated!");
        setIsEditing(false);
        window.location.reload();
      } else {
        showToast("Failed to update receipt", "error");
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const success = await deleteReceipt(receipt.id);
      if (success) {
        showToast("Receipt deleted");
        router.push("/");
      } else {
        showToast("Failed to delete receipt", "error");
      }
    });
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setOutfitDate(receipt.outfit_date);
    setHeaderText(receipt.header_text);
    setTagline(receipt.tagline);
    setNotes(receipt.notes || "");
    setItems(
      receipt.items.map((item) => ({
        description: item.description,
        price: item.price,
      }))
    );
    setImageFile(null);
    setPreviewUrl(null);
  };

  const editedReceipt = {
    ...receipt,
    outfit_date: outfitDate,
    header_text: headerText,
    tagline,
    notes,
    image_url: previewUrl || receipt.image_url,
    items: items
      .filter((item) => item.description)
      .map((item, i) => ({
        id: `edit-${i}`,
        receipt_id: receipt.id,
        description: item.description,
        price: item.price,
        sort_order: i,
      })),
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm text-foreground/60 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                onClick={cancelEdit}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-foreground/60 hover:text-foreground rounded-full bg-black/5 transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isPending}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-background bg-foreground rounded-full hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-foreground/60 hover:text-foreground rounded-full bg-black/5 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-foreground/60 hover:text-foreground rounded-full bg-black/5 transition-colors"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 rounded-full bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
          <p className="text-sm text-red-800">
            Are you sure you want to delete this receipt?
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-3 py-1.5 text-xs font-medium text-red-800 bg-white rounded-lg border border-red-200"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {isPending ? "Deleting..." : "Yes, Delete"}
            </button>
          </div>
        </div>
      )}

      <div
        className={`grid gap-8 ${isEditing ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}
      >
        {/* Edit Form */}
        {isEditing && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold">Edit Receipt</h2>

            {/* New Image */}
            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1.5">
                Replace Photo
              </label>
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
            </div>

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

            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1.5">
                Brand / Header
              </label>
              <input
                type="text"
                value={headerText}
                onChange={(e) => setHeaderText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
              />
            </div>

            <ItemForm items={items} onChange={setItems} />

            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1.5">
                Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1.5">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 resize-none"
              />
            </div>
          </div>
        )}

        {/* Receipt Display */}
        <div className={isEditing ? "" : "max-w-md mx-auto"}>
          <ReceiptCard
            ref={receiptRef}
            receipt={isEditing ? editedReceipt : receipt}
          />
          {receipt.notes && !isEditing && (
            <p className="text-xs text-foreground/40 text-center mt-4 italic">
              {receipt.notes}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
