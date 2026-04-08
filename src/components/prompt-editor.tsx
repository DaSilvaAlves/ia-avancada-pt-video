"use client";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  format: "text" | "json";
}

export function PromptEditor({ value, onChange, format }: PromptEditorProps) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      className="w-full min-h-[200px] p-4 rounded-lg text-sm leading-relaxed outline-none resize-y transition-colors"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.08)",
        color: "var(--foreground)",
        fontFamily:
          format === "json"
            ? "'JetBrains Mono', 'Fira Code', monospace"
            : "'Inter', system-ui, sans-serif",
      }}
    />
  );
}
