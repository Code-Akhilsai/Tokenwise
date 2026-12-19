# TokenWise Model Tiers

This document describes the current model tier catalog defined in `Backend/data/modelPricing.ts`, last audited on **2026-12-19**. No benchmark scores or customer evidence are asserted here because `Backend/data/modelTaskSuitability.ts` is currently empty.

## Tier Coverage Summary

| Provider | Flagship (`flagship`) | Mid-Tier (`mid`) | Smallest (`small`) | Coverage Status |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | `gpt-6.3-astra` | `gpt-6.2-sol`, `gpt-6.1-terra` | `gpt-6-luna` | Complete |
| **Anthropic** | `claude-fable-5-2` | `claude-sonnet-5-5` | `claude-haiku-5-5` | Complete |
| **Google** | `gemini-4-carbon` | `gemini-4-neon` | `gemini-4-hydrogen` | Complete |
| **Mistral** | `mistral-large-4-0` | `mistral-small-2603` | `ministral-3b-2512` | Complete |
| **DeepSeek** | `deepseek-v4-pro` | **None (missing)** | `deepseek-flash` | **Incomplete — no verified mid-tier model** |
| **Groq** | `openai/gpt-oss-120b` | `openai/gpt-oss-20b` | `llama-3.2-1b-preview` *(preview / deprecated)* | **Partial — smallest model needs production replacement** |

## Catalog Details by Provider

### OpenAI
- **Source:** https://developers.openai.com/api/docs/pricing
- `gpt-6.3-astra` — `flagship` (production)
- `gpt-6.2-sol` — `mid` (production)
- `gpt-6.1-terra` — `mid` (production)
- `gpt-6-luna` — `small` (production)

### Anthropic
- **Source:** https://platform.claude.com/docs/en/about-claude/pricing
- `claude-fable-5-2` — `flagship` (production)
- `claude-sonnet-5-5` — `mid` (production)
- `claude-haiku-5-5` — `small` (production)

### Google
- **Source:** https://cloud.google.com/model-garden/pricing
- `gemini-4-carbon` — `flagship` (production)
- `gemini-4-neon` — `mid` (production)
- `gemini-4-hydrogen` — `small` (production)

### Mistral
- **Source:** https://docs.mistral.ai/inference/pricing
- `mistral-large-4-0` — `flagship` (production)
- `mistral-small-2603` — `mid` (production; cached-input pricing **not verified**, omitted from catalog)
- `ministral-3b-2512` — `small` (production; cached-input pricing **not verified**, omitted from catalog)

### DeepSeek
- **Source:** https://api-docs.deepseek.com/quick_start/pricing/
- `deepseek-v4-pro` — `flagship` (production)
- **Mid-tier:** *Not present in catalog.* DeepSeek's official pricing table only lists `deepseek-v4-pro` and `deepseek-flash`. No mid-tier model has been invented or substituted.
- `deepseek-flash` — `small` (production)

### Groq
- **Sources:** https://console.groq.com/docs/models, https://console.groq.com/docs/deprecations
- `openai/gpt-oss-120b` — `flagship` (production) — https://console.groq.com/docs/model/openai/gpt-oss-120b
- `openai/gpt-oss-20b` — `mid` (production) — https://console.groq.com/docs/model/openai/gpt-oss-20b
- `llama-3.2-1b-preview` — `small` (**lifecycle / deprecation concern**) — https://console.groq.com/docs/model/llama-3.2-1b-preview
  - Groq classifies preview models as evaluation-only and marks `llama-3.2-1b-preview` for deprecation (`console.groq.com/docs/deprecations`). It needs to be replaced with a confirmed active production small-tier model.
  - Note: `llama-3.1-8b-instant` was also checked on 2026-12-19 and is **not** a valid replacement because Groq's documentation indicates it has been deprecated (mid-2026).

## Open Gaps & Action Items
1. **DeepSeek mid-tier gap:** Re-check DeepSeek's official pricing page periodically; add a `mid`-tier entry only if DeepSeek publishes a verified model ID and rate card.
2. **Groq small-tier replacement:** Select and verify a currently active, non-deprecated production small-tier model ID and official pricing on `console.groq.com/docs/models` before removing `llama-3.2-1b-preview`.
3. **Mistral caching data:** Do not assume prompt caching savings for `mistral-small-2603` or `ministral-3b-2512` unless Mistral officially documents cached-input prices for them.
4. **Benchmark suitability data:** `Backend/data/modelTaskSuitability.ts` remains empty; task suitability scores and customer evidence must not be fabricated.
