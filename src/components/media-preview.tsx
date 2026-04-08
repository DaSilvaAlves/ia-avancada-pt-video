"use client";

import { useMemo } from "react";
import { X } from "lucide-react";

interface MediaPreviewProps {
  file: File;
  type: "video" | "image";
  onRemove: () => void;
}

export function MediaPreview({ file, type, onRemove }: MediaPreviewProps) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <div className="relative group">
      <button
        onClick={onRemove}
        className="absolute -top-2 -right-2 z-10 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          background: "var(--magenta)",
          color: "var(--foreground)",
        }}
        aria-label="Remover ficheiro"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {type === "video" ? (
        <video
          src={url}
          controls
          className="w-full rounded-lg max-h-48 object-contain"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={file.name}
          className="w-full rounded-lg max-h-48 object-contain"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        />
      )}

      <p
        className="text-xs mt-1 truncate"
        style={{ color: "var(--grey)" }}
      >
        {file.name} ({Math.round(file.size / 1024 / 1024)}MB)
      </p>
    </div>
  );
}
