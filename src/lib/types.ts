// === INPUT ===
export interface UploadInput {
  video?: File;
  image?: File;
  refImage?: File;
  instruction?: string;
}

// === PROCESSAMENTO ===
export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  fps: number;
  format: string;
}

export interface Segment {
  id: number;
  startTime: number;
  endTime: number;
  frames: string[];
  duration: number;
}

export interface SceneAnalysis {
  segmentId: number;
  mainCharacter: {
    description: string;
    action: string;
    speed: string;
  };
  environment: {
    setting: string;
    lighting: string;
    camera: string;
    mood: string;
  };
  objects: string[];
  colors: string[];
  refCharacterApplied: boolean;
}

// === OUTPUT ===
export interface TextPrompt {
  segmentId: number;
  timeRange: string;
  prompt: string;
}

export interface JsonPrompt {
  scene_duration: string;
  sequence: string;
  main_character: {
    description: string;
    action: string;
    speed: string;
  };
  environment: {
    setting: string;
    lighting: string;
    camera: string;
  };
  technical_specs: {
    resolution: string;
    quality: string;
    style: string;
  };
}

export interface GenerationResult {
  textPrompts: TextPrompt[];
  jsonPrompts: JsonPrompt[];
  metadata: VideoMetadata | null;
  segmentCount: number;
}
