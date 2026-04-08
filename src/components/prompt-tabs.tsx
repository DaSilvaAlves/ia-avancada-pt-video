"use client";

import { FileText, Code, Download } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PromptEditor } from "@/components/prompt-editor";
import { SegmentList } from "@/components/segment-list";
import type { TextPrompt, JsonPrompt } from "@/lib/types";

interface PromptTabsProps {
  textPrompts: TextPrompt[];
  jsonPrompts: JsonPrompt[];
  activeTab: "text" | "json";
  activeSegment: number;
  onTabChange: (tab: "text" | "json") => void;
  onSegmentChange: (index: number) => void;
  onTextChange: (index: number, value: string) => void;
  onJsonChange: (index: number, value: string) => void;
  onCopyAll: () => string;
  onDownload: (format: "text" | "json") => void;
}

export function PromptTabs({
  textPrompts,
  jsonPrompts,
  activeTab,
  activeSegment,
  onTabChange,
  onSegmentChange,
  onTextChange,
  onJsonChange,
  onCopyAll,
  onDownload,
}: PromptTabsProps) {
  if (textPrompts.length === 0) return null;

  const currentText = textPrompts[activeSegment];
  const currentJson = jsonPrompts[activeSegment];

  const tabs = [
    { key: "text" as const, label: "Texto", icon: FileText },
    { key: "json" as const, label: "JSON", icon: Code },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      {/* Header: segments + summary */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm font-medium">
          {textPrompts.length} segmento{textPrompts.length > 1 ? "s" : ""} analisado{textPrompts.length > 1 ? "s" : ""}, {textPrompts.length * 2} prompts geradas
        </p>
        <div className="flex gap-2">
          <CopyButton content={onCopyAll()} label="Copiar tudo" />
          <button
            onClick={() => onDownload(activeTab)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "var(--foreground)",
            }}
          >
            <Download className="w-3 h-3" />
            Download .{activeTab === "text" ? "txt" : "json"}
          </button>
        </div>
      </div>

      {/* Segment selector */}
      <SegmentList
        count={textPrompts.length}
        activeIndex={activeSegment}
        onSelect={onSegmentChange}
      />

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium flex-1 justify-center transition-all"
              style={{
                background: isActive ? "rgba(0,245,255,0.08)" : "transparent",
                color: isActive ? "var(--cyan)" : "var(--grey)",
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Editor */}
      <div className="relative">
        {currentText && activeTab === "text" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: "var(--grey)" }}>
                Segmento {currentText.segmentId} ({currentText.timeRange})
              </span>
              <CopyButton content={currentText.prompt} />
            </div>
            <PromptEditor
              value={currentText.prompt}
              onChange={(v) => onTextChange(activeSegment, v)}
              format="text"
            />
          </div>
        )}

        {currentJson && activeTab === "json" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: "var(--grey)" }}>
                Segmento {activeSegment + 1} — JSON cinematográfico
              </span>
              <CopyButton content={JSON.stringify(currentJson, null, 2)} />
            </div>
            <PromptEditor
              value={JSON.stringify(currentJson, null, 2)}
              onChange={(v) => onJsonChange(activeSegment, v)}
              format="json"
            />
          </div>
        )}
      </div>
    </div>
  );
}
