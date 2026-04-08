"use client";

import { useState, useCallback } from "react";
import { extractFrames, segmentFrames, checkBrowserSupport } from "@/lib/video/ffmpeg";
import { analyzeImageFile, analyzeFrameUrl } from "@/lib/ai/huggingface";
import { generatePrompts } from "@/lib/ai/prompt-builder";
import type { SceneAnalysis, GenerationResult, VideoMetadata } from "@/lib/types";

export type PipelineStep =
  | "idle"
  | "uploading"
  | "extracting"
  | "analyzing"
  | "generating"
  | "done"
  | "error";

interface AnalysisState {
  step: PipelineStep;
  stepLabel: string;
  progress: number;
  result: GenerationResult | null;
  error: string | null;
  analyzedCount: number;
  totalSegments: number;
}

const STEP_LABELS: Record<PipelineStep, string> = {
  idle: "",
  uploading: "Upload",
  extracting: "Extrair frames",
  analyzing: "Analisar com IA",
  generating: "Gerar prompts",
  done: "Concluído",
  error: "Erro",
};

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    step: "idle",
    stepLabel: "",
    progress: 0,
    result: null,
    error: null,
    analyzedCount: 0,
    totalSegments: 0,
  });

  const setStep = (step: PipelineStep, progress: number = 0) => {
    setState((prev) => ({
      ...prev,
      step,
      stepLabel: STEP_LABELS[step],
      progress,
      error: step === "error" ? prev.error : null,
    }));
  };

  const analyzeImage = useCallback(
    async (
      image: File,
      refImage?: File | null,
      instruction?: string
    ) => {
      try {
        setStep("uploading", 0.1);

        setStep("analyzing", 0.3);
        const analysis = await analyzeImageFile(image, refImage, instruction, 1);

        setStep("generating", 0.8);
        const result = generatePrompts([analysis]);

        setState((prev) => ({
          ...prev,
          step: "done",
          stepLabel: STEP_LABELS.done,
          progress: 1,
          result,
          analyzedCount: 1,
          totalSegments: 1,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          step: "error",
          stepLabel: STEP_LABELS.error,
          error:
            error instanceof Error ? error.message : "Erro na análise.",
        }));
      }
    },
    []
  );

  const analyzeVideo = useCallback(
    async (
      video: File,
      refImage?: File | null,
      instruction?: string
    ) => {
      try {
        // Check browser support
        const support = checkBrowserSupport();
        if (!support.supported) {
          throw new Error(support.error);
        }

        setStep("uploading", 0.05);

        // Extract frames
        setStep("extracting", 0.1);
        let metadata: VideoMetadata;
        let allFrames: string[];

        const ffmpegResult = await extractFrames(video, (stepName, prog) => {
          setState((prev) => ({
            ...prev,
            stepLabel: stepName,
            progress: 0.1 + prog * 0.3,
          }));
        });
        allFrames = ffmpegResult.frames;
        metadata = ffmpegResult.metadata;

        // Segment frames
        const segments = segmentFrames(allFrames);
        const totalSegments = segments.length;

        setState((prev) => ({ ...prev, totalSegments }));

        // Analyze each segment
        setStep("analyzing", 0.4);
        const analyses: SceneAnalysis[] = [];
        let analyzedCount = 0;

        for (const segment of segments) {
          try {
            // Use middle frame as representative
            const representativeFrame =
              segment.frames[Math.floor(segment.frames.length / 2)] ||
              segment.frames[0];

            const analysis = await analyzeFrameUrl(
              representativeFrame,
              refImage,
              instruction,
              segment.id
            );
            analyses.push(analysis);
          } catch {
            // Graceful degradation — skip failed segment
            analyses.push({
              segmentId: segment.id,
              mainCharacter: {
                description: "Análise indisponível para este segmento",
                action: "Unknown",
                speed: "Unknown",
              },
              environment: {
                setting: "Unknown",
                lighting: "Unknown",
                camera: "Unknown",
                mood: "Unknown",
              },
              objects: [],
              colors: [],
              refCharacterApplied: false,
            });
          }

          analyzedCount++;
          setState((prev) => ({
            ...prev,
            analyzedCount,
            progress: 0.4 + (analyzedCount / totalSegments) * 0.5,
          }));
        }

        // Generate prompts
        setStep("generating", 0.9);
        const result = generatePrompts(analyses, metadata);

        setState((prev) => ({
          ...prev,
          step: "done",
          stepLabel: `${analyzedCount} segmentos analisados, ${result.textPrompts.length * 2} prompts geradas`,
          progress: 1,
          result,
          analyzedCount,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          step: "error",
          stepLabel: STEP_LABELS.error,
          error:
            error instanceof Error ? error.message : "Erro no pipeline.",
        }));
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({
      step: "idle",
      stepLabel: "",
      progress: 0,
      result: null,
      error: null,
      analyzedCount: 0,
      totalSegments: 0,
    });
  }, []);

  const isProcessing = !["idle", "done", "error"].includes(state.step);

  return {
    ...state,
    isProcessing,
    analyzeImage,
    analyzeVideo,
    reset,
  };
}
