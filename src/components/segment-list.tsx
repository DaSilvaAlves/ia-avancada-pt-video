"use client";

interface SegmentListProps {
  count: number;
  activeIndex: number;
  onSelect: (index: number) => void;
}

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export function SegmentList({ count, activeIndex, onSelect }: SegmentListProps) {
  if (count <= 1) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      {Array.from({ length: count }, (_, i) => {
        const start = i * 10;
        const end = (i + 1) * 10;
        const isActive = i === activeIndex;

        return (
          <button
            key={i}
            onClick={() => onSelect(i)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: isActive
                ? "rgba(0,245,255,0.1)"
                : "rgba(255,255,255,0.03)",
              border: `1px solid ${isActive ? "rgba(0,245,255,0.3)" : "rgba(255,255,255,0.08)"}`,
              color: isActive ? "var(--cyan)" : "var(--grey)",
            }}
          >
            Segmento {i + 1} ({formatTime(start)}-{formatTime(end)})
          </button>
        );
      })}
    </div>
  );
}
