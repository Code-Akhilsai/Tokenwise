# TokenWise — AI Prompts

## 1. Purpose

TokenWise uses Google Gemini to convert natural-language descriptions of LLM usage into structured workload data.

The AI is used only for workload extraction. Cost calculations, savings estimates, and model recommendations are handled by deterministic backend logic.

## 2. Model Configuration

- **Provider:** Google Gemini
- **Model:** `gemini-3.5-flash-lite`
- **Response format:** JSON (`application/json`)
- **Maximum output tokens:** 2048
- **Input price assumption:** $0.30 per million tokens
- **Output price assumption:** $2.50 per million tokens

## 3. Workload Extraction Prompt

The following is the prompt currently used by `Backend/services/geminiService.ts`:

```text
Convert the following description into structured LLM workload data.

Return ONLY valid JSON in this format:
{
  "workload_data": [
    {
      "provider": "OpenAI",
      "model": "GPT-4o",
      "requests_per_month": 1000,
      "avg_input_tokens": 500,
      "avg_output_tokens": 200,
      "task_type": "chat",
      "quality_requirement": "good enough is fine",
      "repeated_prefix_share": 30,
      "batch_eligible_share": 20
    }
  ]
}

Allowed task_type values:
chat, classification/extraction, summarisation,
code generation, RAG/Q&A, agentic/multi-step.

Allowed quality_requirement values:
must stay frontier, good enough is fine,
cheapest that works.

Do not invent missing information.
Use null for fields that cannot be inferred.
Percentages must be between 0 and 100.

Description:
${description}
```

## 4. Expected Output Fields

| Field | Description |
|---|---|
| `provider` | LLM provider |
| `model` | Model used by the workload |
| `requests_per_month` | Monthly request volume |
| `avg_input_tokens` | Average input tokens per request |
| `avg_output_tokens` | Average output tokens per request |
| `task_type` | Workload task category |
| `quality_requirement` | Required quality level |
| `repeated_prefix_share` | Percentage of repeated input prefix |
| `batch_eligible_share` | Percentage of requests eligible for batch processing |

Unknown fields should be returned as `null` rather than guessed.

## 5. Validation and Error Handling

The backend validates Gemini's response before accepting it.

Validation includes:

- A non-empty `workload_data` array.
- Provider and model must be strings or null.
- Numeric fields must be finite, non-negative numbers or null.
- Percentage fields must be between 0 and 100.
- Task types must match the allowed task categories.
- Quality requirements must match the allowed values.

Invalid responses are rejected rather than passed into the cost engine.

The frontend allows users to review and correct extracted workload details before adding them.

## 6. AI Budget Protection

Before generating a response, the backend:

1. Counts prompt tokens using Gemini.
2. Estimates the request cost, including a 25% input-token margin and the maximum output-token allowance.
3. Reserves the estimated amount against the daily AI budget.
4. Calls Gemini only if the reservation succeeds.
5. Settles the reservation using actual usage metadata when available.

The configured daily budget limit is $5.

If the budget is exhausted, the backend rejects further AI intake requests.

## 7. Design Decision

Gemini is intentionally restricted to extracting structured workload information. It does not calculate API costs, determine savings, or independently choose optimization recommendations.

This separation keeps financial calculations reproducible and prevents AI-generated estimates from being treated as authoritative cost results.