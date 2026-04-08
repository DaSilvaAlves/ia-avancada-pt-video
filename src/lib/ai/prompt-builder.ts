import type { SceneAnalysis, TextPrompt, JsonPrompt, GenerationResult, VideoMetadata } from "@/lib/types";

function formatTimeRange(startTime: number, endTime: number): string {
  const fmt = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${min}:${String(sec).padStart(2, "0")}`;
  };
  return `${fmt(startTime)}-${fmt(endTime)}`;
}

export function buildTextPrompt(analysis: SceneAnalysis, timeRange?: string): TextPrompt {
  const { mainCharacter, environment, objects, colors } = analysis;

  const parts: string[] = [];

  // Camera + mood opener
  parts.push(
    `${environment.camera} of ${mainCharacter.description}.`
  );

  // Action
  if (mainCharacter.action && mainCharacter.action !== "Static") {
    parts.push(
      `${mainCharacter.action}${mainCharacter.speed && mainCharacter.speed !== "None" ? `, ${mainCharacter.speed}` : ""}.`
    );
  }

  // Environment
  parts.push(
    `${environment.setting}, ${environment.lighting}.`
  );

  // Mood
  if (environment.mood) {
    parts.push(`${environment.mood} atmosphere.`);
  }

  // Objects
  if (objects.length > 0) {
    parts.push(`Visible elements: ${objects.slice(0, 5).join(", ")}.`);
  }

  // Colors
  if (colors.length > 0) {
    parts.push(`Dominant colors: ${colors.slice(0, 4).join(", ")}.`);
  }

  // Technical suffix
  parts.push("Ultra-sharp 4K cinematic quality, shallow depth of field.");

  // Ref character note
  if (analysis.refCharacterApplied) {
    parts.push("(Reference character applied as main subject.)");
  }

  return {
    segmentId: analysis.segmentId,
    timeRange: timeRange || "0:00-0:10",
    prompt: parts.join(" "),
  };
}

export function buildJsonPrompt(
  analysis: SceneAnalysis,
  duration: number = 10
): JsonPrompt {
  return {
    scene_duration: `${duration} seconds`,
    sequence: `${analysis.environment.mood || "Cinematic"} scene — ${mainAction(analysis)}`,
    main_character: {
      description: analysis.mainCharacter.description,
      action: analysis.mainCharacter.action,
      speed: analysis.mainCharacter.speed,
    },
    environment: {
      setting: analysis.environment.setting,
      lighting: analysis.environment.lighting,
      camera: analysis.environment.camera,
    },
    technical_specs: {
      resolution: "1920x1080",
      quality: "Ultra-sharp 4K downsampled to 1080p",
      style: `${analysis.environment.mood || "Cinematic"} ${analysis.colors.length > 0 ? `with ${analysis.colors[0]} tones` : ""}`.trim(),
    },
  };
}

function mainAction(analysis: SceneAnalysis): string {
  if (analysis.mainCharacter.action && analysis.mainCharacter.action !== "Static") {
    return analysis.mainCharacter.action;
  }
  return analysis.mainCharacter.description;
}

export function generatePrompts(
  analyses: SceneAnalysis[],
  metadata?: VideoMetadata | null,
  segmentDuration: number = 10
): GenerationResult {
  const textPrompts: TextPrompt[] = [];
  const jsonPrompts: JsonPrompt[] = [];

  for (const analysis of analyses) {
    const startTime = (analysis.segmentId - 1) * segmentDuration;
    const endTime = Math.min(
      startTime + segmentDuration,
      metadata?.duration || startTime + segmentDuration
    );
    const timeRange = formatTimeRange(startTime, endTime);

    textPrompts.push(buildTextPrompt(analysis, timeRange));
    jsonPrompts.push(buildJsonPrompt(analysis, endTime - startTime));
  }

  return {
    textPrompts,
    jsonPrompts,
    metadata: metadata || null,
    segmentCount: analyses.length,
  };
}
