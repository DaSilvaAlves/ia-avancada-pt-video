import { NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";
import type { SceneAnalysis } from "@/lib/types";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MODEL_ID = "Qwen/Qwen2-VL-7B-Instruct";

function getClient(): HfInference {
  const token = process.env.HF_TOKEN;
  if (!token) {
    throw new Error("HF_TOKEN não configurado. Adiciona-o ao .env.local");
  }
  return new HfInference(token);
}

function buildSystemPrompt(
  instruction?: string,
  hasRefImage?: boolean
): string {
  let prompt = `Analyze this image in extreme cinematic detail.
Describe: main subject, action/movement, environment, lighting,
camera angle, mood, colors, textures.
Be specific about movements, speeds, and transitions.`;

  if (hasRefImage) {
    prompt +=
      "\n\nIMPORTANT: A reference character image is provided as the second image. Describe this scene as if the character in the reference image replaces the main subject/character in the original image. Maintain all actions, movements, and environment but apply the reference character's appearance.";
  }

  if (instruction) {
    prompt += `\n\nUser instruction: ${instruction}`;
  }

  prompt += `\n\nRespond ONLY with valid JSON in this exact format, no other text:
{
  "mainCharacter": {
    "description": "detailed visual description",
    "action": "what they are doing",
    "speed": "movement speed/style"
  },
  "environment": {
    "setting": "location description",
    "lighting": "lighting style",
    "camera": "camera angle and movement",
    "mood": "atmosphere"
  },
  "objects": ["object1", "object2"],
  "colors": ["dominant color1", "color2"]
}`;

  return prompt;
}

async function callWithRetry(
  fn: () => Promise<SceneAnalysis>,
  retries: number = 1
): Promise<SceneAnalysis> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      // Wait 2s before retry
      await new Promise((r) => setTimeout(r, 2000));
      return callWithRetry(fn, retries - 1);
    }
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    // Rate limiting: 30 analyses per hour per IP
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 30, 60 * 60 * 1000);
    if (!rateCheck.allowed) {
      const mins = Math.ceil((rateCheck.retryAfterMs || 0) / 60000);
      return NextResponse.json(
        { error: `Limite de análises atingido. Tenta novamente em ${mins} minutos.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      imageBase64,
      refImageBase64,
      instruction,
      segmentId = 0,
    } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { error: "Imagem não fornecida." },
        { status: 400 }
      );
    }

    const client = getClient();
    const prompt = buildSystemPrompt(instruction, !!refImageBase64);

    const imageContent: Array<{
      type: "image_url" | "text";
      image_url?: { url: string };
      text?: string;
    }> = [
      {
        type: "image_url",
        image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
      },
    ];

    if (refImageBase64) {
      imageContent.push({
        type: "image_url",
        image_url: { url: `data:image/jpeg;base64,${refImageBase64}` },
      });
    }

    imageContent.push({ type: "text", text: prompt });

    const analysis = await callWithRetry(async () => {
      const response = await client.chatCompletion({
        model: MODEL_ID,
        messages: [
          {
            role: "user",
            content: imageContent,
          },
        ],
        max_tokens: 1024,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Resposta vazia da IA.");
      }

      // Extract JSON from response (model might wrap it in markdown)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("A IA não devolveu JSON válido.");
      }

      const parsed = JSON.parse(jsonMatch[0]);

      const result: SceneAnalysis = {
        segmentId,
        mainCharacter: {
          description: parsed.mainCharacter?.description || "Unknown subject",
          action: parsed.mainCharacter?.action || "Static",
          speed: parsed.mainCharacter?.speed || "None",
        },
        environment: {
          setting: parsed.environment?.setting || "Unknown",
          lighting: parsed.environment?.lighting || "Natural",
          camera: parsed.environment?.camera || "Static wide shot",
          mood: parsed.environment?.mood || "Neutral",
        },
        objects: parsed.objects || [],
        colors: parsed.colors || [],
        refCharacterApplied: !!refImageBase64,
      };

      return result;
    });

    return NextResponse.json(analysis);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro na análise.";

    // Detect rate limit
    if (message.includes("429") || message.includes("rate")) {
      return NextResponse.json(
        {
          error:
            "Limite de análises atingido. Tenta novamente em alguns minutos.",
        },
        { status: 429 }
      );
    }

    // Detect timeout
    if (message.includes("timeout") || message.includes("ETIMEDOUT")) {
      return NextResponse.json(
        {
          error:
            "Análise demorou mais que o esperado. Tenta novamente.",
        },
        { status: 504 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
