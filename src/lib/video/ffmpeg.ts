"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL, fetchFile } from "@ffmpeg/util";
import type { VideoMetadata, Segment } from "@/lib/types";

let ffmpegInstance: FFmpeg | null = null;

export type ProgressCallback = (step: string, progress: number) => void;

export function checkBrowserSupport(): { supported: boolean; error?: string } {
  if (typeof SharedArrayBuffer === "undefined") {
    return {
      supported: false,
      error:
        "O teu browser não suporta SharedArrayBuffer. Usa Chrome ou Firefox recente.",
    };
  }
  if (typeof WebAssembly === "undefined") {
    return {
      supported: false,
      error: "O teu browser não suporta WebAssembly.",
    };
  }
  return { supported: true };
}

async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpegInstance) return ffmpegInstance;

  const ffmpeg = new FFmpeg();

  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  ffmpegInstance = ffmpeg;
  return ffmpeg;
}

export async function extractMetadata(file: File): Promise<VideoMetadata> {
  // Use video element to get basic metadata
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      resolve({
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        fps: 30, // Default, FFmpeg probe would give exact value
        format: file.type,
      });
      URL.revokeObjectURL(video.src);
    };
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error("Não foi possível ler os metadados do vídeo."));
    };
    video.src = URL.createObjectURL(file);
  });
}

export async function extractFrames(
  file: File,
  onProgress?: ProgressCallback
): Promise<{ frames: string[]; metadata: VideoMetadata }> {
  const support = checkBrowserSupport();
  if (!support.supported) {
    throw new Error(support.error);
  }

  onProgress?.("Carregar FFmpeg", 0);
  const ffmpeg = await getFFmpeg();

  onProgress?.("Carregar vídeo", 0.1);
  const fileData = await fetchFile(file);
  await ffmpeg.writeFile("input.mp4", fileData);

  // Get metadata
  const metadata = await extractMetadata(file);
  const durationSecs = Math.floor(metadata.duration);

  onProgress?.("Extrair frames", 0.2);

  // Extract 1 frame per second
  await ffmpeg.exec([
    "-i",
    "input.mp4",
    "-vf",
    "fps=1",
    "-q:v",
    "2",
    "frame_%04d.jpg",
  ]);

  // Read extracted frames
  const frames: string[] = [];
  for (let i = 1; i <= durationSecs; i++) {
    const fileName = `frame_${String(i).padStart(4, "0")}.jpg`;
    try {
      const data = await ffmpeg.readFile(fileName);
      const uint8 = data instanceof Uint8Array ? data : new TextEncoder().encode(data as string);
      const blob = new Blob([new Uint8Array(uint8)], { type: "image/jpeg" });
      const url = URL.createObjectURL(blob);
      frames.push(url);

      onProgress?.("Extrair frames", 0.2 + (i / durationSecs) * 0.7);
    } catch {
      // Frame might not exist if video is shorter than expected
      break;
    }
  }

  // Cleanup
  await ffmpeg.deleteFile("input.mp4");
  for (let i = 1; i <= frames.length; i++) {
    const fileName = `frame_${String(i).padStart(4, "0")}.jpg`;
    try {
      await ffmpeg.deleteFile(fileName);
    } catch {
      // ignore cleanup errors
    }
  }

  onProgress?.("Frames extraídos", 1);
  return { frames, metadata };
}

export function segmentFrames(
  frames: string[],
  segmentDuration: number = 10
): Segment[] {
  const segments: Segment[] = [];
  const totalFrames = frames.length;

  for (let i = 0; i < totalFrames; i += segmentDuration) {
    const segmentFrames = frames.slice(i, i + segmentDuration);
    const segmentId = segments.length + 1;

    // Select 3 representative frames: start, middle, end
    const representative: string[] = [];
    if (segmentFrames.length >= 3) {
      representative.push(segmentFrames[0]);
      representative.push(segmentFrames[Math.floor(segmentFrames.length / 2)]);
      representative.push(segmentFrames[segmentFrames.length - 1]);
    } else {
      representative.push(...segmentFrames);
    }

    segments.push({
      id: segmentId,
      startTime: i,
      endTime: Math.min(i + segmentDuration, totalFrames),
      frames: representative,
      duration: segmentFrames.length,
    });
  }

  return segments;
}
