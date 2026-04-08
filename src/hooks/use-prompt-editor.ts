"use client";

import { useState, useCallback } from "react";
import type { TextPrompt, JsonPrompt } from "@/lib/types";

export interface PromptEditorState {
  textPrompts: TextPrompt[];
  jsonPrompts: JsonPrompt[];
  activeTab: "text" | "json";
  activeSegment: number;
}

export function usePromptEditor() {
  const [state, setState] = useState<PromptEditorState>({
    textPrompts: [],
    jsonPrompts: [],
    activeTab: "text",
    activeSegment: 0,
  });

  const setPrompts = useCallback(
    (textPrompts: TextPrompt[], jsonPrompts: JsonPrompt[]) => {
      setState((prev) => ({
        ...prev,
        textPrompts,
        jsonPrompts,
        activeSegment: 0,
      }));
    },
    []
  );

  const setActiveTab = useCallback((tab: "text" | "json") => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const setActiveSegment = useCallback((index: number) => {
    setState((prev) => ({ ...prev, activeSegment: index }));
  }, []);

  const updateTextPrompt = useCallback((index: number, newText: string) => {
    setState((prev) => {
      const updated = [...prev.textPrompts];
      updated[index] = { ...updated[index], prompt: newText };
      return { ...prev, textPrompts: updated };
    });
  }, []);

  const updateJsonPrompt = useCallback((index: number, newJson: string) => {
    try {
      const parsed = JSON.parse(newJson);
      setState((prev) => {
        const updated = [...prev.jsonPrompts];
        updated[index] = parsed;
        return { ...prev, jsonPrompts: updated };
      });
    } catch {
      // Invalid JSON — don't update state, user is still editing
    }
  }, []);

  const getAllTextContent = useCallback((): string => {
    return state.textPrompts
      .map(
        (p) =>
          `PROMPT ${p.segmentId}: (${p.timeRange})\n${p.prompt}`
      )
      .join("\n\n---\n\n");
  }, [state.textPrompts]);

  const getAllJsonContent = useCallback((): string => {
    return JSON.stringify(state.jsonPrompts, null, 2);
  }, [state.jsonPrompts]);

  const downloadPrompts = useCallback(
    (format: "text" | "json") => {
      const content =
        format === "text" ? getAllTextContent() : getAllJsonContent();
      const ext = format === "text" ? "txt" : "json";
      const mimeType = format === "text" ? "text/plain" : "application/json";

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ia-avancada-pt-prompts.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [getAllTextContent, getAllJsonContent]
  );

  return {
    ...state,
    setPrompts,
    setActiveTab,
    setActiveSegment,
    updateTextPrompt,
    updateJsonPrompt,
    getAllTextContent,
    getAllJsonContent,
    downloadPrompts,
  };
}
