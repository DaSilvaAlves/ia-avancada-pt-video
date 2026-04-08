# Arquitectura — IA Avançada PT Video

---
Versão: 0.1 | Estado: Draft | Data: 07/04/2026
Autor: Aria (@architect)
PRD: PRD.md (aprovado 07/04/2026)
---

## 1. Visão geral

```
┌──────────────────────────────────────────────────────────────────┐
│                        UTILIZADOR                                │
│                    (Browser Desktop/Mobile)                      │
└──────────────┬───────────────────────────────────┬───────────────┘
               │ Upload vídeo/imagem               │ Editar/Copiar prompts
               ▼                                   ▲
┌──────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Vercel)                             │
│                Next.js 15 + React 19 + Tailwind v4               │
│                                                                  │
│  ┌────────────┐  ┌────────────┐  ┌─────────────────────────┐    │
│  │ Upload     │  │ Preview    │  │ Prompt Editor            │    │
│  │ Zone       │  │ Panel      │  │ ┌─────────┬───────────┐ │    │
│  │ (D&D)      │  │ (vídeo +   │  │ │  Texto  │   JSON    │ │    │
│  │            │  │  imagem)   │  │ └─────────┴───────────┘ │    │
│  └────────────┘  └────────────┘  └─────────────────────────┘    │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │              Next.js API Routes (serverless)              │    │
│  │  POST /api/upload    → Recebe ficheiros, valida, guarda   │    │
│  │  POST /api/analyze   → Envia para IA, recebe análise      │    │
│  │  POST /api/generate  → Transforma análise em prompts      │    │
│  └──────────────────────┬────────────────────────────────────┘    │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────────────┐
│                    SERVIÇOS EXTERNOS (Gratuitos)                  │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐  │
│  │ Hugging Face     │  │ FFmpeg (via API Route)               │  │
│  │ Inference API    │  │                                      │  │
│  │                  │  │ • Extrai frames chave do vídeo       │  │
│  │ • Qwen2-VL       │  │ • Segmenta em blocos de ~10s        │  │
│  │ • Análise imagem │  │ • Extrai metadados (duração, FPS)   │  │
│  │ • Análise frames │  │                                      │  │
│  │                  │  │ Runs no servidor Vercel (serverless) │  │
│  │ FREE TIER        │  │ FREE (open source)                   │  │
│  └──────────────────┘  └──────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

## 2. Stack tecnológica

| Camada | Tecnologia | Versão | Custo | Justificação |
|--------|-----------|--------|-------|--------------|
| **Frontend** | Next.js | 15 | Gratuito | SSR, App Router, API Routes integradas |
| **UI** | React | 19 | Gratuito | Componentes reactivos, Server Components |
| **Estilos** | Tailwind CSS | v4 | Gratuito | Utility-first, dark theme nativo |
| **Linguagem** | TypeScript | 5.x | Gratuito | Type safety, DX |
| **IA (imagem)** | Qwen2-VL via Hugging Face | Latest | Gratuito (free tier) | Melhor modelo open source multimodal |
| **IA (fallback)** | Replicate | - | Pay-per-use (~0,01€/run) | Quando free tier esgotar |
| **Vídeo** | FFmpeg | 7.x | Gratuito | Extracção de frames, segmentação |
| **Upload** | Vercel Blob | - | 1GB gratuito | Storage temporário de uploads |
| **Deploy** | Vercel | - | Gratuito (hobby) | Zero config, edge network |
| **Ícones** | Lucide React | - | Gratuito | Consistente, leve |

### Custo total MVP: 0€

## 3. Estrutura do projecto

```
alturense-videos/
├── public/
│   └── fonts/                    # Inter + JetBrains Mono (se necessário)
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Layout raiz (dark theme, fonts)
│   │   ├── page.tsx              # Página principal (upload + resultados)
│   │   ├── globals.css           # Tailwind + variáveis CSS
│   │   └── api/
│   │       ├── upload/
│   │       │   └── route.ts      # POST: receber e validar ficheiros
│   │       ├── analyze/
│   │       │   └── route.ts      # POST: enviar para IA, receber análise
│   │       └── generate/
│   │           └── route.ts      # POST: transformar análise em prompts
│   ├── components/
│   │   ├── ui/                   # Componentes base (Button, Card, Tabs, etc.)
│   │   ├── upload-zone.tsx       # Drag & drop upload (vídeo + imagem + ref)
│   │   ├── media-preview.tsx     # Preview do média carregado
│   │   ├── prompt-editor.tsx     # Editor inline de prompts
│   │   ├── prompt-tabs.tsx       # Tabs: Texto | JSON
│   │   ├── segment-list.tsx      # Lista de segmentos de vídeo (~10s cada)
│   │   ├── copy-button.tsx       # Botão copiar para clipboard
│   │   └── progress-bar.tsx      # Indicador de progresso da análise
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── huggingface.ts    # Cliente Hugging Face Inference API
│   │   │   ├── prompt-builder.ts # Constrói prompts texto + JSON a partir da análise
│   │   │   └── replicate.ts      # Cliente Replicate (fallback)
│   │   ├── video/
│   │   │   └── ffmpeg.ts         # Wrapper FFmpeg: frames, segmentação, metadados
│   │   ├── upload/
│   │   │   └── validator.ts      # Validação: tipo, tamanho, formato
│   │   └── types.ts              # Tipos TypeScript partilhados
│   └── hooks/
│       ├── use-upload.ts         # Hook: estado de upload + drag & drop
│       ├── use-analysis.ts       # Hook: estado da análise IA (loading, result, error)
│       └── use-prompt-editor.ts  # Hook: edição de prompts + undo
├── PRD.md                        # PRD aprovado
├── ARCHITECTURE.md               # Este documento
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .env.local                    # HF_TOKEN, REPLICATE_TOKEN (se necessário)
```

## 4. Componentes — responsabilidades

### 4.1 Frontend (React Components)

| Componente | Responsabilidade | Props principais |
|------------|-----------------|------------------|
| `UploadZone` | Drag & drop de 3 ficheiros: vídeo, imagem, ref image | `onUpload(files)`, `acceptedTypes` |
| `MediaPreview` | Mostra preview do média carregado (vídeo player / imagem) | `file`, `type` |
| `SegmentList` | Lista de segmentos de vídeo com timestamp | `segments[]`, `onSelect(segment)` |
| `PromptTabs` | Tabs para alternar entre formato Texto e JSON | `textPrompt`, `jsonPrompt` |
| `PromptEditor` | Textarea editável com syntax highlight (JSON) | `value`, `onChange`, `format` |
| `CopyButton` | Copiar prompt para clipboard (individual ou batch) | `content`, `label` |
| `ProgressBar` | Progresso da análise IA (upload → frames → análise → prompts) | `step`, `progress` |

### 4.2 API Routes (Backend serverless)

| Route | Método | Input | Output | Timeout |
|-------|--------|-------|--------|---------|
| `/api/upload` | POST | FormData (ficheiros) | `{ fileId, metadata }` | 30s |
| `/api/analyze` | POST | `{ fileId, refImageId?, instruction? }` | `{ segments[], analysis }` | 120s |
| `/api/generate` | POST | `{ analysis, format: "text" \| "json" \| "both" }` | `{ textPrompts[], jsonPrompts[] }` | 30s |

### 4.3 Módulos lib/

| Módulo | Responsabilidade |
|--------|-----------------|
| `huggingface.ts` | Enviar frames + ref image para Qwen2-VL via HF Inference API, receber análise |
| `replicate.ts` | Fallback: mesmo contrato que huggingface.ts, usa Replicate API |
| `prompt-builder.ts` | Transforma análise raw da IA em 2 formatos: texto cinematográfico extenso + JSON estruturado |
| `ffmpeg.ts` | Extrair frames chave (1/s), segmentar vídeo em blocos de ~10s, ler metadados |
| `validator.ts` | Validar uploads: formato (MP4/MOV/WebM/PNG/JPG/WebP), tamanho (< 100MB), segurança |
| `types.ts` | Interfaces TypeScript: `Segment`, `Analysis`, `CinematicPrompt`, `JsonPrompt` |

## 5. Fluxo de dados detalhado

### 5.1 Fluxo completo — Vídeo + ref image

```
UTILIZADOR                 FRONTEND                    API ROUTES                  SERVIÇOS
    │                         │                            │                          │
    │─── Upload vídeo ───────▶│                            │                          │
    │─── Upload ref image ───▶│                            │                          │
    │─── Instrução (texto) ──▶│                            │                          │
    │                         │                            │                          │
    │                         │── POST /api/upload ───────▶│                          │
    │                         │                            │── Validar ficheiros      │
    │                         │                            │── Guardar temp (Blob)    │
    │                         │◀── { fileId, metadata } ───│                          │
    │                         │                            │                          │
    │                         │── POST /api/analyze ──────▶│                          │
    │                         │                            │── FFmpeg: extrair frames─▶│ FFmpeg
    │                         │                            │◀── frames[] ─────────────│
    │                         │                            │                          │
    │                         │                            │── Enviar frames + ref ──▶│ Hugging Face
    │                         │                            │   + instrução            │ (Qwen2-VL)
    │                         │                            │◀── análise raw ──────────│
    │                         │◀── { segments, analysis }──│                          │
    │                         │                            │                          │
    │                         │── POST /api/generate ─────▶│                          │
    │                         │                            │── prompt-builder.ts      │
    │                         │                            │   análise → texto + JSON │
    │                         │◀── { textPrompts,          │                          │
    │                         │     jsonPrompts } ─────────│                          │
    │                         │                            │                          │
    │◀── Mostrar resultados ──│                            │                          │
    │    (2 tabs: Texto/JSON) │                            │                          │
    │                         │                            │                          │
    │── Editar prompts ──────▶│ (local, sem API call)      │                          │
    │── Copiar/Download ─────▶│ (clipboard / ficheiro)     │                          │
```

### 5.2 Fluxo — Imagem estática (simplificado)

```
Upload imagem → POST /api/upload → POST /api/analyze (sem FFmpeg, directo para IA)
→ POST /api/generate → Mostrar prompts
```

## 6. Tipos TypeScript core

```typescript
// === INPUT ===
interface UploadInput {
  video?: File          // Vídeo (MP4, MOV, WebM) — até 100MB
  image?: File          // Imagem estática (PNG, JPG, WebP)
  refImage?: File       // Imagem de referência (substituição personagem)
  instruction?: string  // Instrução do utilizador (opcional)
}

// === PROCESSAMENTO ===
interface VideoMetadata {
  duration: number      // Segundos
  width: number
  height: number
  fps: number
  format: string
}

interface Segment {
  id: number
  startTime: number     // Segundos
  endTime: number       // Segundos
  frames: string[]      // URLs dos frames extraídos
  duration: number      // ~10 segundos
}

interface SceneAnalysis {
  segmentId: number
  mainCharacter: {
    description: string
    action: string
    speed: string
  }
  environment: {
    setting: string
    lighting: string
    camera: string
    mood: string
  }
  objects: string[]
  colors: string[]
  refCharacterApplied: boolean  // Se ref image foi usada
}

// === OUTPUT ===
interface TextPrompt {
  segmentId: number
  timeRange: string     // "0:00-0:10"
  prompt: string        // Texto cinematográfico extenso
}

interface JsonPrompt {
  scene_duration: string
  sequence: string
  main_character: {
    description: string
    action: string
    speed: string
  }
  environment: {
    setting: string
    lighting: string
    camera: string
  }
  technical_specs: {
    resolution: string
    quality: string
    style: string
  }
}

interface GenerationResult {
  textPrompts: TextPrompt[]
  jsonPrompts: JsonPrompt[]
  metadata: VideoMetadata | null
  segmentCount: number
}
```

## 7. Modelo IA — Estratégia

### 7.1 Escolha: Qwen2-VL via Hugging Face

| Aspecto | Detalhe |
|---------|---------|
| **Modelo** | Qwen2-VL-7B-Instruct |
| **Provider** | Hugging Face Inference API (gratuito) |
| **Capacidades** | Análise de imagem + frames de vídeo, descrição detalhada, compreensão espacial |
| **Limite free** | Rate limited (~30 req/hora, suficiente para MVP) |
| **Fallback** | Replicate (Qwen2-VL ou LLaVA) — pay-per-use |

### 7.2 Prompt engineering para a IA

A qualidade do output depende do prompt enviado à IA. O sistema usa 2 prompts internos:

**Prompt de análise (enviado com os frames):**
```
Analyze this image/video frame in extreme cinematic detail.
Describe: main subject, action/movement, environment, lighting,
camera angle, mood, colors, textures.
If a reference character image is provided, describe the scene
as if that character replaces the original subject.
Be specific about movements, speeds, and transitions.
```

**Prompt de geração (transforma análise em formato final):**
```
Transform this scene analysis into a cinematic prompt optimized
for AI video generation (Kling, Sora, Runway).
Output TWO versions:
1. EXTENDED TEXT: Rich, descriptive paragraph with cinematic language
2. JSON: Structured with scene_duration, sequence, main_character,
   environment, camera, technical_specs
```

### 7.3 Pipeline de processamento

```
Vídeo input (30s)
    │
    ▼ FFmpeg
Extrair 1 frame/segundo → 30 frames
    │
    ▼ Agrupar
Segmento 1: frames 1-10 (0:00-0:10)
Segmento 2: frames 11-20 (0:10-0:20)
Segmento 3: frames 21-30 (0:20-0:30)
    │
    ▼ Para cada segmento
Seleccionar 3 frames representativos (início, meio, fim)
    │
    ▼ Hugging Face API
Enviar 3 frames + ref image + instrução → Análise
    │
    ▼ prompt-builder.ts
Análise → Prompt Texto + Prompt JSON
    │
    ▼ Output
3 segmentos × 2 formatos = 6 prompts
```

## 8. FFmpeg — Processamento de vídeo

### 8.1 Limitação Vercel Serverless

Vercel serverless functions têm limite de **50MB de package** e **10s de execução** (hobby) ou **60s** (pro). FFmpeg binário é ~80MB.

**Solução: ffmpeg.wasm (WebAssembly)**

| Aspecto | Detalhe |
|---------|---------|
| **Biblioteca** | `@ffmpeg/ffmpeg` + `@ffmpeg/util` |
| **Execução** | No browser do utilizador (client-side) |
| **Vantagem** | Zero custo servidor, sem limites de Vercel |
| **Desvantagem** | Mais lento que nativo (~2-3x), usa RAM do browser |
| **Limite prático** | Vídeos até ~100MB funcionam bem em desktops modernos |

### 8.2 Operações FFmpeg

```typescript
// Extrair frames (1 por segundo)
ffmpeg -i input.mp4 -vf "fps=1" -q:v 2 frame_%04d.jpg

// Extrair metadados
ffprobe -v quiet -print_format json -show_format -show_streams input.mp4

// Segmentar vídeo (blocos de 10s) — apenas para referência temporal
// Na prática, agrupamos frames por timestamp
```

## 9. Segurança

| Camada | Medida | Implementação |
|--------|--------|---------------|
| **Upload** | Validação de tipo de ficheiro | Verificar magic bytes (não só extensão) |
| **Upload** | Limite de tamanho | 100MB máximo por ficheiro |
| **Upload** | Rate limiting | 10 uploads/hora por IP |
| **API** | Rate limiting | 30 análises/hora por IP |
| **API** | Sanitização de instrução | Limpar HTML/scripts da instrução do utilizador |
| **Storage** | Ficheiros temporários | Auto-delete após 1 hora |
| **Tokens** | API keys em .env.local | Nunca expostos ao frontend |

## 10. Performance — Targets

| Operação | Target | Estratégia |
|----------|--------|-----------|
| Upload 50MB | < 10s | Vercel Blob com progress |
| Extracção de frames (30s vídeo) | < 15s | ffmpeg.wasm client-side |
| Análise IA (1 segmento) | < 20s | HF Inference API |
| Análise IA (3 segmentos) | < 45s | Sequencial (free tier não permite paralelo) |
| Geração de prompts | < 2s | Local, sem API call |
| Total (vídeo 30s) | < 90s | Upload + frames + análise + geração |
| Total (imagem) | < 30s | Upload + análise + geração |

## 11. Deploy — Estratégia

### 11.1 MVP (Gratuito)

```
┌─────────────────────────────┐
│     Vercel (Hobby Plan)     │
│     FREE                    │
│                             │
│  • Next.js frontend + API   │
│  • Vercel Blob (1GB free)   │
│  • Edge network (CDN)       │
│  • Auto HTTPS               │
│  • Preview deploys          │
└─────────────────────────────┘
         │
         ▼ API calls
┌─────────────────────────────┐
│  Hugging Face Inference     │
│  FREE TIER                  │
│                             │
│  • Qwen2-VL model           │
│  • Rate limited             │
│  • Suficiente para MVP      │
└─────────────────────────────┘
```

### 11.2 Escala (SaaS futuro)

```
Vercel Pro ($20/mês) → Replicate pay-per-use → Supabase Auth (free tier)
```

## 12. Decisões arquitecturais (ADRs)

### ADR-01: FFmpeg client-side (WASM) em vez de server-side
- **Decisão:** Processar vídeo no browser via ffmpeg.wasm
- **Razão:** Vercel serverless não suporta FFmpeg nativo (binário demasiado grande). Client-side elimina custo de servidor e limites de execução.
- **Trade-off:** Mais lento em mobile, mais uso de RAM do browser.
- **Mitigação:** Limitar a 100MB. Mostrar aviso em dispositivos com pouca memória.

### ADR-02: Hugging Face Inference API como provider IA principal
- **Decisão:** Usar HF Inference API gratuita com Qwen2-VL
- **Razão:** Custo zero para MVP, modelo multimodal forte, API simples.
- **Trade-off:** Rate limited (~30 req/hora), pode ter filas em horários de pico.
- **Mitigação:** Fallback para Replicate. Implementar retry com backoff.

### ADR-03: Prompt generation local (não IA)
- **Decisão:** A transformação de análise → prompt cinematográfica é feita localmente via `prompt-builder.ts`, não por uma segunda chamada IA.
- **Razão:** Mais rápido, zero custo, mais controlável. O formato do prompt é previsível.
- **Trade-off:** Menos "criativo" que uma segunda IA.
- **Mitigação:** Templates de prompt bem escritos com variações.

### ADR-04: Single-page app (sem routing complexo)
- **Decisão:** A aplicação é uma única página com estados (upload → processamento → resultados).
- **Razão:** Fluxo linear simples, sem necessidade de navegação complexa. Melhor UX para o caso de uso.
- **Trade-off:** Se o SaaS crescer, precisará de routing (dashboard, histórico, conta).
- **Mitigação:** Next.js App Router permite adicionar páginas facilmente no futuro.

## 13. Dependências npm (estimativa)

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@huggingface/inference": "^3.0.0",
    "@ffmpeg/ffmpeg": "^0.12.0",
    "@ffmpeg/util": "^0.12.0",
    "lucide-react": "^0.400.0",
    "tailwind-merge": "^2.0.0",
    "clsx": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "tailwindcss": "^4.0.0",
    "@types/react": "^19.0.0",
    "@types/node": "^22.0.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

**Total de dependências: ~10** — projecto leve e focado.

## 14. Riscos técnicos e mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| ffmpeg.wasm lento em mobile | Alta | Médio | Aviso "use desktop" + limitar tamanho em mobile |
| HF rate limit atingido | Média | Alto | Fallback Replicate + queue com retry |
| Qwen2-VL qualidade insuficiente para vídeo | Média | Alto | Benchmark com 5 vídeos reais antes de avançar |
| Vercel Blob 1GB insuficiente | Baixa | Baixo | Auto-delete após 1h + upgrade se necessário |
| Browser crash com vídeos grandes | Baixa | Médio | Validar tamanho no upload + progress feedback |
