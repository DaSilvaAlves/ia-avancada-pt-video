# PRD Técnico — IA Avançada PT Video

---
Versão: 0.1 | Estado: Draft | Data: 07/04/2026
Autor: Eurico
Stakeholders:
  - Eurico — Product Owner (decisão final)
  - Uma (AIOX) — Design & UX (aprovação UX)
---

## 01. Contexto

Plataformas actuais de geração de prompts cinematográficos a partir de vídeo/imagem (Kimi K2.5, entre outras) apresentam limitações críticas:

1. **Não permitem upload de imagem de referência** para substituição de personagem junto com o vídeo
2. **Prompts geradas não são editáveis** — o utilizador não pode ajustar detalhes antes de exportar
3. **Apenas um formato de output** — não oferecem prompt em texto extenso E em JSON cinematográfico estruturado
4. **Apenas um tipo de input** — aceitam vídeo OU imagem, não ambos

Estas limitações obrigam a workflows manuais fragmentados entre múltiplas ferramentas, consumindo tempo e reduzindo a qualidade do output final.

## 02. Objetivo

Construir uma plataforma web (com potencial SaaS futuro) que analise vídeos e imagens via IA open source e gere prompts cinematográficos editáveis em dois formatos (texto extenso e JSON estruturado), prontos para utilização directa em plataformas de animação IA (Kling, Sora, Runway).

## 03. Métricas de sucesso

| ID    | Métrica                              | Baseline       | Target       | Prazo   | Método           |
|-------|--------------------------------------|----------------|--------------|---------|------------------|
| MS-01 | Tempo médio por prompt gerada        | 15-30 min (manual) | < 2 min  | +30 d   | Medição interna  |
| MS-02 | Precisão da análise de cena          | N/A            | > 80%        | +30 d   | Avaliação manual |
| MS-03 | Satisfação do utilizador com output  | N/A            | > 4/5        | +45 d   | Feedback directo |
| MS-04 | Prompts utilizáveis sem edição       | 0%             | > 60%        | +30 d   | Avaliação manual |
| MS-05 | Utilizadores activos (fase SaaS)     | 0              | 100          | +90 d   | Analytics        |

## 04. Âmbito

**Incluído (MVP):**
- Upload de vídeo (até 100MB)
- Upload de imagem estática
- Upload de imagem de referência (substituição de personagem)
- Análise de média via modelo IA open source
- Geração de prompt em 2 formatos: texto extenso + JSON cinematográfico
- Segmentação automática em blocos de ~10 segundos
- Editor de prompt inline (editar antes de exportar)
- Download/copiar prompt
- Design system dark theme (identidade Alturense)
- Responsive (desktop + mobile)

**Fora de scope (MVP):**
- Geração de vídeo directa (utilizador usa Kling/Sora/Runway externamente)
- Sistema de contas/autenticação (fase SaaS)
- Pagamento/subscrição (fase SaaS)
- API pública (fase SaaS)
- App mobile nativa
- Integração directa com Kling/Sora/Runway

## 05. Utilizadores alvo

- **Criador de conteúdo (primário)** — Produz vídeos curtos para redes sociais, literacia técnica média, usa desktop e mobile. Precisa de prompts rápidas e editáveis para alimentar ferramentas de IA de vídeo. Exemplo: Eurico (restaurante Alturense, menus do dia).
- **Video artist / Editor (secundário)** — Profissional criativo que usa ferramentas IA para produção de vídeo. Literacia técnica alta, precisa de controlo fino sobre prompts (JSON estruturado). Desktop principal.
- **Pequeno negócio (terciário)** — Quer conteúdo vídeo profissional para redes sociais sem equipa de produção. Literacia técnica baixa-média, precisa de workflow simples.

## 06. Referências de UX/Design

- **Referência visual:** Kimi K2.5 Instant (interface de upload + output segmentado)
- **Diferenciação UX:** Editor de prompt inline, dual output (texto + JSON), suporte imagem + vídeo
- **Design:** Dark theme, interface minimal, foco no conteúdo
- **Acessibilidade:** WCAG 2.1 AA
- **Formatos vídeo suportados:** MP4, MOV, WebM
- **Formatos imagem suportados:** PNG, JPG, WebP

## 07. Requisitos funcionais

**Must (MVP):**
- RF-01 [Must]: Upload de vídeo com preview antes de processar
- RF-02 [Must]: Upload de imagem estática com preview
- RF-03 [Must]: Upload de imagem de referência para substituição de personagem
- RF-04 [Must]: Análise automática do média via IA open source (detectar cenas, movimentos, personagens, ambiente, iluminação)
- RF-05 [Must]: Geração de prompt em formato texto extenso (descritivo, cinematográfico)
- RF-06 [Must]: Geração de prompt em formato JSON cinematográfico estruturado (com campos: scene_duration, sequence, main_character, environment, camera, technical_specs)
- RF-07 [Must]: Segmentação automática de vídeo em blocos de ~10 segundos, cada um com prompt própria
- RF-08 [Must]: Editor inline para ajustar prompts geradas antes de exportar
- RF-09 [Must]: Botão copiar/download de cada prompt individual ou batch completo
- RF-10 [Must]: Suporte para ambos inputs (imagem E vídeo) no mesmo fluxo

**Should:**
- RF-11 [Should]: Drag & drop para upload de ficheiros
- RF-12 [Should]: Indicador de progresso durante análise IA
- RF-13 [Should]: Histórico de sessão (últimas 10 análises sem login)
- RF-14 [Should]: Pré-visualização lado a lado: média original vs prompts geradas
- RF-15 [Should]: Selecção de estilo cinematográfico (realista, anime, cyberpunk, etc.)

**Could:**
- RF-16 [Could]: Biblioteca de prompts testadas e validadas (community-driven, fase SaaS)
- RF-17 [Could]: Comparação A/B de prompts variantes
- RF-18 [Could]: Export para clipboard formatado por plataforma (Kling, Sora, Runway)

**Won't (MVP):**
- RF-19 [Won't]: Geração de vídeo directa
- RF-20 [Won't]: Contas de utilizador / autenticação
- RF-21 [Won't]: Sistema de pagamento

## 08. Requisitos técnicos

- RT-01 [Stack]: React 19 + Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- RT-02 [IA / Modelos]: Modelos open source para análise de vídeo/imagem:
  - Opção A: LLaVA-Video / LLaVA-Next (análise multimodal de vídeo)
  - Opção B: CogVLM2-Video (análise de vídeo open source)
  - Opção C: Qwen2-VL (multimodal, forte em vídeo)
  - Decisão final após benchmark no M-02
- RT-03 [Backend]: Next.js API Routes + processamento de vídeo via FFmpeg (segmentação em frames)
- RT-04 [Storage]: Upload temporário local (MVP) → S3/R2 (SaaS)
- RT-05 [Performance]:
  - Upload: até 100MB, com progress bar
  - Análise: < 30s para imagem, < 2min para vídeo de 30s
  - Resposta da UI: < 100ms para interacções
- RT-06 [Segurança]: Rate limiting, validação de ficheiros (tipo + tamanho), sanitização de inputs
- RT-07 [Deploy]: Vercel (frontend) + servidor GPU para inferência IA (Replicate / Modal / RunPod)
- RT-08 [Processamento de vídeo]: FFmpeg para:
  - Extracção de frames chave (1 frame/segundo)
  - Segmentação temporal em blocos de 10s
  - Extracção de metadados (resolução, duração, FPS)

## 09. Fluxos principais

**Fluxo 1 — Vídeo + imagem de referência → Prompts cinematográficas**
1. Utilizador abre a plataforma
2. Faz upload de vídeo (drag & drop ou botão)
3. Faz upload de imagem de referência (personagem substituto)
4. Escreve instrução opcional (ex: "substituir o lutador principal pelo personagem da foto")
5. Clica "Analisar"
6. Sistema segmenta vídeo em blocos de ~10s via FFmpeg
7. Para cada segmento, IA analisa: acção, personagens, ambiente, câmara, iluminação
8. IA gera prompts com personagem substituído pela referência
9. Output apresentado em 2 tabs: Texto Extenso | JSON Cinematográfico
10. Utilizador edita prompts inline se necessário
11. Utilizador copia/download prompts individuais ou batch
12. Utilizador usa prompts no Kling/Sora/Runway externamente

**Fluxo 2 — Imagem estática → Prompt cinematográfica**
1. Utilizador faz upload de imagem (ex: prato de comida, cena, produto)
2. Opcionalmente adiciona imagem de referência
3. Clica "Analisar"
4. IA analisa: composição, objectos, cores, iluminação, mood
5. Gera 1 prompt em ambos os formatos (texto + JSON)
6. Utilizador edita e exporta

**Fluxo alternativo / Erro**
- Ficheiro inválido (formato não suportado): mensagem clara + formatos aceites
- Ficheiro demasiado grande (> 100MB): mensagem com limite + sugestão de compressão
- IA timeout (> 3 min): retry automático 1x, depois mensagem ao utilizador
- Vídeo sem conteúdo detectável: prompt genérica com aviso "análise limitada"

## 10. Critérios de aceitação

- CA-01 [RF-01]: Dado que faço upload de um vídeo MP4 de 38MB, quando o upload termina, então vejo preview do vídeo com duração e resolução.
- CA-02 [RF-03]: Dado que fiz upload de vídeo E imagem de referência, quando a análise termina, então as prompts mencionam o personagem da imagem de referência em vez do original.
- CA-03 [RF-05+RF-06]: Dado que a análise está completa, quando vejo os resultados, então tenho 2 tabs: "Texto" com prompt descritiva e "JSON" com estrutura cinematográfica.
- CA-04 [RF-07]: Dado que o vídeo tem 30 segundos, quando a análise termina, então vejo 3 segmentos de ~10s, cada um com a sua prompt.
- CA-05 [RF-08]: Dado que vejo uma prompt gerada, quando clico no texto, então posso editar directamente e as alterações são preservadas.
- CA-06 [RF-09]: Dado que editei as prompts, quando clico "Copiar tudo", então todas as prompts (editadas) são copiadas para o clipboard.
- CA-07 [RF-10]: Dado que estou na página principal, quando vejo a zona de upload, então tenho opção clara para "Vídeo" e "Imagem".

## 11. Dependências e riscos

**Dependências:**
- Modelo IA open source multimodal com capacidade de análise de vídeo (LLaVA-Video, CogVLM2, Qwen2-VL)
- FFmpeg para processamento de vídeo (extracção de frames, segmentação)
- Servidor com GPU para inferência (Replicate, Modal, ou RunPod)
- Vercel para hosting do frontend

**Riscos:**

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Modelos open source não atingem qualidade do Kimi | Alta | Alto | Benchmark de 3 modelos antes de escolher; fallback para API paga se necessário |
| Custo de GPU para inferência elevado | Média | Alto | Começar com Replicate (pay-per-use); optimizar batch; cache de resultados |
| Latência de análise de vídeo > 2min | Média | Médio | Processamento assíncrono com polling; optimizar extracção de frames |
| Upload de vídeos grandes falha | Baixa | Médio | Upload chunked com retry; compressão client-side |
| Substituição de personagem imprecisa | Alta | Médio | Prompt engineering iterativo; opção de edição manual sempre disponível |

## 12. Plano de testes

- **Teste de modelos IA**: Benchmark de LLaVA-Video vs CogVLM2 vs Qwen2-VL com 5 vídeos reais — escolher o melhor
- **Teste de upload**: Vídeos de 10MB, 50MB, 100MB — verificar progress bar e tempo
- **Teste de segmentação**: Vídeo de 30s, 60s, 120s — verificar divisão correcta em blocos de 10s
- **Teste de prompt quality**: 10 prompts geradas → usadas no Kling — avaliar qualidade do vídeo resultante
- **Teste de substituição**: Upload vídeo + ref image — verificar que prompts mencionam personagem correcto
- **Teste de edição**: Editar prompt → copiar → verificar que edição é preservada
- **Teste cross-browser**: Chrome, Firefox, Safari, Edge
- **Teste mobile**: Responsive em iPhone e Android
- **Critério de entrada em produção**: Eurico aprova qualidade de 5 prompts + 3 vídeos gerados a partir delas

## 13. Timeline e milestones

| Milestone | Descrição | Data estimada | Responsável |
|-----------|-----------|---------------|-------------|
| M-01 | PRD aprovado | 07/04/2026 | Eurico |
| M-02 | Benchmark modelos IA (escolha final) | 12/04/2026 | Dev |
| M-03 | Protótipo UI (upload + preview) | 16/04/2026 | Dev + Uma |
| M-04 | Pipeline de análise funcional (imagem) | 21/04/2026 | Dev |
| M-05 | Pipeline de análise funcional (vídeo + segmentação) | 28/04/2026 | Dev |
| M-06 | Editor de prompts + dual format (texto + JSON) | 03/05/2026 | Dev |
| M-07 | Substituição de personagem via ref image | 08/05/2026 | Dev |
| M-08 | QA + testes com conteúdo real | 12/05/2026 | Eurico + QA |
| M-09 | Deploy MVP (Vercel + GPU backend) | 15/05/2026 | DevOps |
| M-10 | Launch público | 19/05/2026 | Eurico |

**Rollout:** MVP pessoal → beta com 10 utilizadores → público
**Rollback:** Reverter deploy Vercel para versão anterior
**Fase SaaS (pós-MVP):** Autenticação, planos, API pública, biblioteca de prompts

---

## Arquitectura de alto nível (MVP)

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Vercel)                     │
│              Next.js 15 + React 19 + Tailwind           │
│                                                         │
│  ┌─────────┐  ┌──────────┐  ┌────────────────────────┐ │
│  │ Upload  │  │ Preview  │  │ Prompt Editor          │ │
│  │ Zone    │  │ Panel    │  │ (texto + JSON tabs)    │ │
│  │ (D&D)  │  │          │  │ + copy/download        │ │
│  └────┬────┘  └──────────┘  └────────────────────────┘ │
│       │                                                 │
│       ▼                                                 │
│  ┌──────────────────────────────────────────────┐       │
│  │          Next.js API Routes                   │       │
│  │  /api/upload → /api/analyze → /api/generate   │       │
│  └──────────────┬───────────────────────────────┘       │
└─────────────────┼───────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND IA (Replicate / Modal)              │
│                                                         │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ FFmpeg   │  │ Modelo IA    │  │ Prompt Generator │  │
│  │ (frames) │→ │ (análise)    │→ │ (texto + JSON)   │  │
│  └──────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
```
