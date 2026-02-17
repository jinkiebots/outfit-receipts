"use client";

import { useState, useCallback, useRef } from "react";
import { X, ImageIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploadProps {
  onImageSelect: (file: File, previewUrl: string) => void;
  previewUrl: string | null;
  onClear: () => void;
}

export function ImageUpload({ onImageSelect, previewUrl, onClear }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      onImageSelect(file, url);
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (previewUrl) {
    return (
      <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 group">
        <Image
          src={previewUrl}
          alt="Outfit preview"
          fill
          className="object-cover"
        />
        <button
          type="button"
          onClick={onClear}
          className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      className={`w-full aspect-[3/4] rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${
        isDragging
          ? "border-foreground bg-foreground/5"
          : "border-black/20 hover:border-black/40 bg-white/50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-3 text-center px-4">
        <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center">
          <ImageIcon className="w-6 h-6 text-foreground/40" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground/70">
            Drop your outfit photo here
          </p>
          <p className="text-xs text-foreground/40 mt-1">
            or click to browse
          </p>
        </div>
      </div>
    </div>
  );
}
