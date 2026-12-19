# TokenWise Pricing Sources & Audit Notes

This document records the official pricing sources, current catalog values in `Backend/data/modelPricing.ts`, assumptions, and unresolved verification items as of **2026-12-19**. All prices are in **USD per 1 million tokens**.

## Official Provider Sources

- **OpenAI:** https://developers.openai.com/api/docs/pricing
- **Anthropic:** https://platform.claude.com/docs/en/about-claude/pricing
- **Google Cloud (Model Garden):** https://cloud.google.com/model-garden/pricing
- **Mistral AI:** https://docs.mistral.ai/inference/pricing
- **DeepSeek:** https://api-docs.deepseek.com/quick_start/pricing/
- **Groq:** https://console.groq.com/docs/models (deprecations: https://console.groq.com/docs/deprecations)

## Current Catalog Pricing (`Backend/data/modelPricing.ts`)

| Provider | Model ID | Tier | Input / 1M | Output / 1M | Cached Input Read / 1M | Batch Discount | Source URL | Last Verified | Audit Notes |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| OpenAI | `gpt-6.3-astra` | flagship | `$8.00` | `$40.00` | `$0.40` | `50%` | https://developers.openai.com/api/docs/pricing | 2026-12-18 | Short-context rate (<272K tokens). |
| OpenAI | `gpt-6.2-sol` | mid | `$2.00` | `$10.00` | `$0.10` | `50%` | https://developers.openai.com/api/docs/pricing | 2026-12-18 | Short-context rate (<272K tokens). |
| OpenAI | `gpt-6.1-terra` | mid | `$1.00` | `$5.00` | `$0.05` | `50%` | https://developers.openai.com/api/docs/pricing | 2026-12-18 | Short-context rate (<272K tokens). |
| OpenAI | `gpt-6-luna` | small | `$0.10` | `$0.50` | `$0.01` | `50%` | https://developers.openai.com/api/docs/pricing | 2026-12-18 | Short-context rate (<272K tokens). |
| Anthropic | `claude-fable-5-2` | flagship | `$8.00` | `$40.00` | `$0.20` | `50%` | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-18 | Cache read only; cache write surcharges not modeled. |
| Anthropic | `claude-sonnet-5-5` | mid | `$2.00` | `$10.00` | `$0.10` | `50%` | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-18 | Cache read only; cache write surcharges not modeled. |
| Anthropic | `claude-haiku-5-5` | small | `$0.10` | `$0.50` | `$0.01` | `50%` | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-18 | Applies to ≤100K tokens; >100K tokens are `$0.50`/`$2.50` (`$0.05` cache read). |
| Google | `gemini-4-carbon` | flagship | `$4.00` | `$20.00` | `$0.20` | `50%` | https://cloud.google.com/model-garden/pricing | 2026-12-18 | Global endpoint rate. Batch/Flex: `$2.00`/`$10.00`. |
| Google | `gemini-4-neon` | mid | `$3.00` | `$15.00` | `$0.15` | `50%` *(verify)* | https://cloud.google.com/model-garden/pricing | 2026-12-18 | Global endpoint rate. See unresolved batch eligibility note below. |
| Google | `gemini-4-hydrogen` | small | `$1.50` | `$7.50` | `$0.075` | `50%` | https://cloud.google.com/model-garden/pricing | 2026-12-18 | Global endpoint rate. Batch/Flex: `$0.75`/`$3.75`. |
| Mistral | `mistral-large-4-0` | flagship | `$0.70` | `$2.10` | `$0.07` | `50%` | https://docs.mistral.ai/inference/pricing | 2026-12-18 | Standard rate; regional EU endpoints carry +10%. |
| Mistral | `mistral-small-2603` | mid | `$0.15` | `$0.60` | *Not set* | `50%` | https://docs.mistral.ai/inference/pricing | 2026-12-18 | Cached-input price removed; not listed in official primary table. Do not assume caching savings. |
| Mistral | `ministral-3b-2512` | small | `$0.10` | `$0.10` | *Not set* | `50%` | https://docs.mistral.ai/inference/pricing | 2026-12-18 | Cached-input price removed; not listed in official primary table. Do not assume caching savings. |
| DeepSeek | `deepseek-v4-pro` | flagship | `$1.32` | `$3.96` | `$0.044` | *Not set* | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-18 | Peak rates stored. Off-peak is 50% lower (`$0.66`/`$1.98`, `$0.022` hit). No Batch API discount documented. |
| DeepSeek | `deepseek-flash` | small | `$0.30` | `$1.20` | `$0.006` | *Not set* | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-18 | Peak rates stored. Off-peak is 50% lower (`$0.15`/`$0.60`, `$0.003` hit). No Batch API discount documented. |
| Groq | `openai/gpt-oss-120b` | flagship | `$0.33` | `$0.71` | `$0.17` | *Not set* | https://console.groq.com/docs/model/openai/gpt-oss-120b | 2026-12-18 | Confirm live billing tier & per-model batch eligibility on Groq Console. |
| Groq | `openai/gpt-oss-20b` | mid | `$0.17` | `$0.36` | `$0.09` | *Not set* | https://console.groq.com/docs/model/openai/gpt-oss-20b | 2026-12-18 | Confirm live billing tier & per-model batch eligibility on Groq Console. |
| Groq | `llama-3.2-1b-preview` | small | `$0.04` | `$0.04` | *Not set* | *Not set* | https://console.groq.com/docs/model/llama-3.2-1b-preview | 2026-12-18 | **Preview / deprecated — NOT production-ready.** |

*(DeepSeek has no verified `mid`-tier model in this catalog.)*

## Unresolved Verification Items

1. **Mistral cached-input pricing:** `mistral-small-2603` and `ministral-3b-2512` show `—` for cached input on https://docs.mistral.ai/inference/pricing. `cachedInputPricePerMillion` was removed from `Backend/data/modelPricing.ts` on 2026-12-19, so the cost engine returns `$0` caching savings for both models.
2. **Groq batch-pricing eligibility & rate tiers:** Groq's general documentation describes asynchronous Batch API jobs with a 50% discount, but per-model batch eligibility for `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, and `llama-3.2-1b-preview` is not yet verified, so `batchDiscount` remains unset for all Groq entries. Additionally, secondary documentation snippets referenced alternate rates (`$0.15`/`$0.60` for `openai/gpt-oss-120b`; `$0.075`/`$0.30` for `openai/gpt-oss-20b`) — confirm directly in the live Groq Console before changing prices.
3. **Groq `llama-3.2-1b-preview` deprecation:** Marked for deprecation/evaluation-only on https://console.groq.com/docs/deprecations. Checking `llama-3.1-8b-instant` showed it has also been deprecated (mid-2026), so `llama-3.2-1b-preview` remains temporarily unchanged until a verified active production replacement is selected.
4. **Google `gemini-4-neon` batch/deferred pricing:** While `gemini-4-carbon` and `gemini-4-hydrogen` batch/flex rates align with a 50% discount on https://cloud.google.com/model-garden/pricing, documentation excerpts contained conflicting deferred/batch numbers for `gemini-4-neon` (`$0.15` input / `$15.00` output vs `$1.50` / `$7.50`). Keep `batchDiscount: 0.5` flagged for direct verification on the live Vertex AI pricing table.

## Pricing Assumptions & Limitations

- **Context-length tiers are not dynamically switched:**
  - **OpenAI:** Catalog values reflect **short-context (<272K tokens)** rates. Long-context requests incur higher rates.
  - **Anthropic:** `claude-haiku-5-5` catalog values reflect **≤100K tokens** (`$0.10`/`$0.50`, `$0.01` cache read). Requests over 100K tokens cost `$0.50`/`$2.50` (`$0.05` cache read).
- **Cache-write surcharges are not modeled:**
  - `costEngine.ts` computes caching savings from `(inputPricePerMillion - cachedInputPricePerMillion)` on repeated prefixes.
  - Anthropic 5-minute cache writes cost **1.25×** base input (1-hour writes cost **2×**), and Google Cloud documents separate cache-write fees (e.g., `$3.75/1M` for `gemini-4-neon`, `$1.875/1M` for `gemini-4-hydrogen`).
- **Regional endpoint surcharges are not modeled:**
  - **Google Cloud:** Non-global (regional) endpoints add **+10%** over global endpoint rates.
  - **Mistral AI:** Regional EU inference endpoints add **+10%** over standard rates.
- **Time-of-day pricing is not modeled (DeepSeek):**
  - Catalog values reflect **Peak** rates (`01:00–04:00` and `06:00–10:00 UTC`, Mon–Fri excluding Chinese public holidays). **Off-Peak** rates are **50% lower**.
- **No fabricated data:** No unverified prices, model IDs, benchmark scores, or customer evidence have been added.
