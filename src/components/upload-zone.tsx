"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { Upload, Film, ImageIcon, UserCircle } from "lucide-react";
import { getAcceptString, type MediaType } from "@/lib/upload/validator";
import { MediaPreview } from "@/components/media-preview";

interface SlotConfig {
  key: "video" | "image" | "refImage";
  label: string;
  sublabel: string;
  icon: typeof Film;
  mediaType: MediaType;
}

const SLOTS: SlotConfig[] = [
  {
    key: "video",
    label: "Vídeo",
    sublabel: "MP4, MOV, WebM (até 100MB)",
    icon: Film,
    mediaType: "video",
  },
  {
    key: "image",
    label: "Imagem",
    sublabel: "PNG, JPG, WebP",
    icon: ImageIcon,
    mediaType: "image",
  },
  {
    key: "refImage",
    label: "Imagem de referência",
    sublabel: "Personagem para substituição",
    icon: UserCircle,
    mediaType: "image",
  },
];

interface UploadZoneProps {
  video: File | null;
  image: File | null;
  refImage: File | null;
  instruction: string;
  errors: Record<string, string>;
  hasFiles: boolean;
  onSetFile: (slot: "video" | "image" | "refImage", file: File | null) => void;
  onRemoveFile: (slot: "video" | "image" | "refImage") => void;
  onSetInstruction: (value: string) => void;
  onAnalyze: () => void;
}

function UploadSlot({
  config,
  file,
  error,
  onFile,
  onRemove,
}: {
  config: SlotConfig;
  file: File | null;
  error?: string;
  onFile: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const Icon = config.icon;

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) onFile(droppedFile);
    },
    [onFile]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  if (file) {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium mb-1" style={{ color: "var(--grey)" }}>
          {config.label}
        </p>
        <MediaPreview
          file={file}
          type={config.mediaType}
          onRemove={onRemove}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-medium mb-1" style={{ color: "var(--grey)" }}>
        {config.label}
      </p>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl cursor-pointer transition-all duration-200"
        style={{
          background: isDragging
            ? "rgba(0,245,255,0.08)"
            : "rgba(255,255,255,0.025)",
          border: isDragging
            ? "2px dashed var(--cyan)"
            : "1px dashed rgba(255,255,255,0.15)",
        }}
      >
        <Icon
          className="w-8 h-8"
          style={{ color: isDragging ? "var(--cyan)" : "var(--grey)" }}
        />
        <div className="text-center">
          <p className="text-sm font-medium">
            <span style={{ color: "var(--cyan)" }}>Clica</span> ou arrasta
          </p>
          <p className="text-xs" style={{ color: "var(--grey2)" }}>
            {config.sublabel}
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={getAcceptString(config.mediaType)}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
          className="hidden"
        />
      </div>
      {error && (
        <p className="text-xs mt-1" style={{ color: "var(--magenta)" }}>
          {error}
        </p>
      )}
    </div>
  );
}

export function UploadZone({
  video,
  image,
  refImage,
  instruction,
  errors,
  hasFiles,
  onSetFile,
  onRemoveFile,
  onSetInstruction,
  onAnalyze,
}: UploadZoneProps) {
  const files = { video, image, refImage };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {SLOTS.map((slot) => (
          <UploadSlot
            key={slot.key}
            config={slot}
            file={files[slot.key]}
            error={errors[slot.key]}
            onFile={(f) => onSetFile(slot.key, f)}
            onRemove={() => onRemoveFile(slot.key)}
          />
        ))}
      </div>

      <div>
        <label
          htmlFor="instruction"
          className="text-sm font-medium mb-1 block"
          style={{ color: "var(--grey)" }}
        >
          Instrução (opcional)
        </label>
        <input
          id="instruction"
          type="text"
          value={instruction}
          onChange={(e) => onSetInstruction(e.target.value)}
          placeholder="Ex: substituir o personagem principal pelo da foto"
          className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-colors"
          style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "var(--foreground)",
          }}
        />
      </div>

      <button
        onClick={onAnalyze}
        disabled={!hasFiles}
        className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
        style={{
          background: hasFiles ? "var(--cyan)" : "rgba(255,255,255,0.05)",
          color: hasFiles ? "#04040A" : "var(--grey)",
          boxShadow: hasFiles ? "0 0 20px rgba(0,245,255,0.3)" : "none",
        }}
      >
        <Upload className="w-4 h-4" />
        Analisar
      </button>
    </div>
  );
}
