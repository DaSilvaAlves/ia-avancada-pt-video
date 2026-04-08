"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CopyButtonProps {
  content: string;
  label?: string;
  className?: string;
}

export function CopyButton({
  content,
  label = "Copiar",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${className}`}
      style={{
        background: copied
          ? "rgba(57,255,20,0.1)"
          : "rgba(255,255,255,0.05)",
        border: `1px solid ${copied ? "rgba(57,255,20,0.3)" : "rgba(255,255,255,0.1)"}`,
        color: copied ? "var(--lime)" : "var(--foreground)",
      }}
    >
      {copied ? (
        <>
          <Check className="w-3 h-3" />
          Copiado!
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          {label}
        </>
      )}
    </button>
  );
}
