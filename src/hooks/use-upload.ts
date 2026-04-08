"use client";

import { useState, useCallback } from "react";
import { validateFile, type MediaType } from "@/lib/upload/validator";

export interface UploadState {
  video: File | null;
  image: File | null;
  refImage: File | null;
  instruction: string;
  errors: Record<string, string>;
}

const initialState: UploadState = {
  video: null,
  image: null,
  refImage: null,
  instruction: "",
  errors: {},
};

export function useUpload() {
  const [state, setState] = useState<UploadState>(initialState);

  const setFile = useCallback(
    (slot: "video" | "image" | "refImage", file: File | null) => {
      if (!file) {
        setState((prev) => ({
          ...prev,
          [slot]: null,
          errors: { ...prev.errors, [slot]: "" },
        }));
        return;
      }

      const mediaType: MediaType = slot === "video" ? "video" : "image";
      const result = validateFile(file, mediaType);

      if (!result.valid) {
        setState((prev) => ({
          ...prev,
          errors: { ...prev.errors, [slot]: result.error! },
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        [slot]: file,
        errors: { ...prev.errors, [slot]: "" },
      }));
    },
    []
  );

  const setInstruction = useCallback((value: string) => {
    setState((prev) => ({ ...prev, instruction: value }));
  }, []);

  const removeFile = useCallback((slot: "video" | "image" | "refImage") => {
    setState((prev) => ({
      ...prev,
      [slot]: null,
      errors: { ...prev.errors, [slot]: "" },
    }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const hasFiles = !!(state.video || state.image);

  return {
    ...state,
    hasFiles,
    setFile,
    setInstruction,
    removeFile,
    reset,
  };
}
