"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { uploadImageToImgBB } from "@/lib/imgbb";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
  aspect?: "square" | "wide";
}

export default function ImageUpload({
  value,
  onChange,
  label = "Upload Image",
  helperText = "JPG, PNG, WebP, or GIF · Max 5MB",
  aspect = "square",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      onChange(url);
      toast.success("Image uploaded successfully!");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to upload image.";
      toast.error(message);
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const aspectClass =
    aspect === "wide" ? "h-48 w-full rounded-2xl" : "h-32 w-32 rounded-full";

  return (
    <div className="space-y-2">
      {label && (
        <p className="text-xs font-semibold text-foreground">{label}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleInputChange}
        className="sr-only"
      />

      {value ? (
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`relative overflow-hidden border border-border bg-secondary ${aspectClass}`}
          >
            <Image
              src={value}
              alt="Uploaded preview"
              fill
              unoptimized
              className="object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0C0A24]/60 backdrop-blur-sm">
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              <span>{uploading ? "Uploading..." : "Change Image"}</span>
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={uploading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/15 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
            isDragging
              ? "border-primary bg-accent/60"
              : "border-border bg-background hover:border-primary/60 hover:bg-secondary/40"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                Uploading to ImgBB...
              </p>
            </>
          ) : (
            <>
              <ImagePlus className="h-7 w-7 text-primary" />
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                Click or drag & drop an image
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{helperText}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
