"use client";

import { Loader2 } from "lucide-react";

interface ProgressBarProps {
  step: string;
  progress: number; // 0-1
  isActive: boolean;
}

export function ProgressBar({ step, progress, isActive }: ProgressBarProps) {
  if (!isActive) return null;

  const percent = Math.round(progress * 100);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Loader2
          className="w-4 h-4 animate-spin"
          style={{ color: "var(--cyan)" }}
        />
        <span className="text-sm font-medium">{step}</span>
        <span className="text-sm ml-auto" style={{ color: "var(--grey)" }}>
          {percent}%
        </span>
      </div>
      <div
        className="w-full h-1.5 rounded-full overflow-hidden"
        style={{ background: "rgba(255,255,255,0.05)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${percent}%`,
            background: "var(--cyan)",
            boxShadow: "0 0 8px rgba(0,245,255,0.4)",
          }}
        />
      </div>
    </div>
  );
}
