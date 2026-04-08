"use client";

import { Film, AlertTriangle } from "lucide-react";
import { UploadZone } from "@/components/upload-zone";
import { ProgressBar } from "@/components/progress-bar";
import { PromptTabs } from "@/components/prompt-tabs";
import { useUpload } from "@/hooks/use-upload";
import { useAnalysis } from "@/hooks/use-analysis";
import { usePromptEditor } from "@/hooks/use-prompt-editor";
import { useEffect, useState } from "react";

export default function Home() {
  const upload = useUpload();
  const analysis = useAnalysis();
  const editor = usePromptEditor();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Sync analysis results to editor
  useEffect(() => {
    if (analysis.result) {
      editor.setPrompts(
        analysis.result.textPrompts,
        analysis.result.jsonPrompts
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis.result]);

  // Mobile warning for large videos
  const showMobileWarning =
    isMobile && upload.video && upload.video.size > 50 * 1024 * 1024;

  const handleAnalyze = async () => {
    if (upload.video) {
      await analysis.analyzeVideo(
        upload.video,
        upload.refImage,
        upload.instruction || undefined
      );
    } else if (upload.image) {
      await analysis.analyzeImage(
        upload.image,
        upload.refImage,
        upload.instruction || undefined
      );
    }
  };

  const handleNewAnalysis = () => {
    upload.reset();
    analysis.reset();
  };

  const showUpload = analysis.step === "idle";
  const showProgress = analysis.isProcessing;
  const showResults = analysis.step === "done" && analysis.result;
  const showError = analysis.step === "error";

  return (
    <main className="min-h-screen flex flex-col items-center p-4 sm:p-8 pt-10 sm:pt-16">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Film className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: "var(--cyan)" }} />
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          IA Avançada PT Video
        </h1>
      </div>
      <p
        className="text-sm sm:text-base text-center max-w-xl mb-8 sm:mb-12"
        style={{ color: "var(--grey)" }}
      >
        Transforma imagens e vídeos em prompts cinematográficos para IA
      </p>

      {/* Mobile warning for large videos */}
      {showMobileWarning && (
        <div
          className="w-full max-w-3xl mx-auto mb-4 p-3 rounded-lg text-xs flex items-center gap-2 animate-fade-in"
          style={{
            background: "rgba(255,184,0,0.08)",
            border: "1px solid rgba(255,184,0,0.2)",
            color: "var(--gold)",
          }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Recomendamos usar desktop para vídeos grandes. O processamento pode ser lento em mobile.
        </div>
      )}

      {/* Upload zone */}
      {showUpload && (
        <div className="animate-fade-in w-full">
          <UploadZone
            video={upload.video}
            image={upload.image}
            refImage={upload.refImage}
            instruction={upload.instruction}
            errors={upload.errors}
            hasFiles={upload.hasFiles}
            onSetFile={upload.setFile}
            onRemoveFile={upload.removeFile}
            onSetInstruction={upload.setInstruction}
            onAnalyze={handleAnalyze}
          />
        </div>
      )}

      {/* Progress */}
      {showProgress && (
        <div className="animate-fade-in w-full">
          <ProgressBar
            step={analysis.stepLabel}
            progress={analysis.progress}
            isActive={true}
          />
        </div>
      )}

      {/* Error */}
      {showError && (
        <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 items-center animate-fade-in">
          <div
            className="w-full p-4 rounded-lg text-sm"
            style={{
              background: "rgba(255,0,110,0.08)",
              border: "1px solid rgba(255,0,110,0.2)",
              color: "var(--magenta)",
            }}
          >
            {analysis.error}
          </div>
          <button
            onClick={handleNewAnalysis}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-white/10"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "var(--foreground)",
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Results */}
      {showResults && (
        <div className="w-full flex flex-col gap-6 items-center animate-fade-in">
          <PromptTabs
            textPrompts={editor.textPrompts}
            jsonPrompts={editor.jsonPrompts}
            activeTab={editor.activeTab}
            activeSegment={editor.activeSegment}
            onTabChange={editor.setActiveTab}
            onSegmentChange={editor.setActiveSegment}
            onTextChange={editor.updateTextPrompt}
            onJsonChange={editor.updateJsonPrompt}
            onCopyAll={() =>
              editor.activeTab === "text"
                ? editor.getAllTextContent()
                : editor.getAllJsonContent()
            }
            onDownload={editor.downloadPrompts}
          />

          <button
            onClick={handleNewAnalysis}
            className="px-4 py-2 rounded-lg text-sm font-medium mt-4 transition-colors hover:bg-white/10"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "var(--foreground)",
            }}
          >
            Nova análise
          </button>
        </div>
      )}
    </main>
  );
}
