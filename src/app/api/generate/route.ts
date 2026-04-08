import { NextResponse } from "next/server";
import { generatePrompts } from "@/lib/ai/prompt-builder";
import type { SceneAnalysis, VideoMetadata } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      analyses,
      metadata,
    }: {
      analyses: SceneAnalysis[];
      metadata?: VideoMetadata | null;
    } = body;

    if (!analyses || !Array.isArray(analyses) || analyses.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma análise fornecida." },
        { status: 400 }
      );
    }

    const result = generatePrompts(analyses, metadata);

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro na geração de prompts.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
