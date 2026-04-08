import type { SceneAnalysis } from "@/lib/types";

const ANALYSIS_PROMPT = `Analyze this image in extreme cinematic detail.
Describe: main subject, action/movement, environment, lighting,
camera angle, mood, colors, textures.
If a reference character image is provided, describe the scene
as if that character replaces the original subject.
Be specific about movements, speeds, and transitions.

Respond in this exact JSON format:
{
  "mainCharacter": {
    "description": "detailed visual description",
    "action": "what they are doing",
    "speed": "movement speed/style"
  },
  "environment": {
    "setting": "location description",
    "lighting": "lighting style and direction",
    "camera": "camera angle and movement",
    "mood": "overall mood/atmosphere"
  },
  "objects": ["object1", "object2"],
  "colors": ["color1", "color2"]
}`;

function buildPrompt(instruction?: string, hasRefImage?: boolean): string {
  let prompt = ANALYSIS_PROMPT;

  if (hasRefImage) {
    prompt +=
      "\n\nIMPORTANT: A reference character image is provided. Describe this scene as if the character in the reference image replaces the main subject/character in the original image. Maintain all actions, movements, and environment but apply the reference character's appearance.";
  }

  if (instruction) {
    prompt += `\n\nUser instruction: ${instruction}`;
  }

  return prompt;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix to get raw base64
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function blobUrlToBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const base64 = result.split(",")[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      })
      .catch(reject);
  });
}

export async function analyzeImage(options: {
  imageBase64: string;
  refImageBase64?: string;
  instruction?: string;
  segmentId?: number;
}): Promise<SceneAnalysis> {
  const { imageBase64, refImageBase64, instruction, segmentId = 0 } = options;

  const prompt = buildPrompt(instruction, !!refImageBase64);

  const messages: Array<{
    role: string;
    content: Array<{ type: string; text?: string; image_url?: { url: string } }>;
  }> = [
    {
      role: "user",
      content: [
        {
          type: "image_url",
          image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
        },
      ],
    },
  ];

  // Add reference image if provided
  if (refImageBase64) {
    messages[0].content.push({
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${refImageBase64}` },
    });
  }

  messages[0].content.push({ type: "text", text: prompt });

  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageBase64,
      refImageBase64,
      instruction,
      segmentId,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Erro desconhecido" }));
    throw new Error(error.error || `Erro na análise: ${response.status}`);
  }

  return response.json();
}

export async function analyzeImageFile(
  image: File,
  refImage?: File | null,
  instruction?: string,
  segmentId?: number
): Promise<SceneAnalysis> {
  const imageBase64 = await fileToBase64(image);
  const refImageBase64 = refImage ? await fileToBase64(refImage) : undefined;

  return analyzeImage({
    imageBase64,
    refImageBase64,
    instruction,
    segmentId,
  });
}

export async function analyzeFrameUrl(
  frameUrl: string,
  refImage?: File | null,
  instruction?: string,
  segmentId?: number
): Promise<SceneAnalysis> {
  const imageBase64 = await blobUrlToBase64(frameUrl);
  const refImageBase64 = refImage ? await fileToBase64(refImage) : undefined;

  return analyzeImage({
    imageBase64,
    refImageBase64,
    instruction,
    segmentId,
  });
}
