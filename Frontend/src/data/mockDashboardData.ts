import type {
  BackendWorkload,
  QualityRequirement,
  TaskType,
} from "../types/dashboard";

export const TASK_TYPE_OPTIONS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat / Conversational" },
  {
    value: "classification/extraction",
    label: "Classification / Extraction",
  },
  { value: "summarisation", label: "Summarisation" },
  { value: "code generation", label: "Code Generation" },
  { value: "RAG/Q&A", label: "RAG / Q&A" },
  { value: "agentic/multi-step", label: "Agentic / Multi-step" },
];

export const QUALITY_REQUIREMENT_OPTIONS: {
  value: QualityRequirement;
  label: string;
  hint: string;
}[] = [
  {
    value: "must stay frontier",
    label: "Must stay frontier",
    hint: "Flagship alternatives only",
  },
  {
    value: "good enough is fine",
    label: "Good enough is fine",
    hint: "Mid & small tier alternatives",
  },
  {
    value: "cheapest that works",
    label: "Cheapest that works",
    hint: "Small tier alternatives only",
  },
];

export const AI_PROMPT_PRESETS: { label: string; prompt: string }[] = [
  {
    label: "Support RAG Chatbot",
    prompt:
      "Customer support chatbot on OpenAI gpt-6.3-astra handling 850,000 RAG/Q&A requests per month. Average 2,200 input tokens with 60% repeated system prompt prefix and 320 output tokens. Good enough quality is fine and 15% of follow-ups can be batched.",
  },
  {
    label: "PR Code Review Agent",
    prompt:
      "Automated code generation & review workflow using Anthropic claude-fable-5-2 for 120,000 requests/month. Each request uses 4,800 input tokens (45% repeated rubric) and 650 output tokens. Must stay frontier quality, 30% batch eligible.",
  },
  {
    label: "Document Classifier",
    prompt:
      "High-volume classification/extraction pipeline on Google gemini-4-carbon processing 1,400,000 requests/month with 950 input tokens, 90 output tokens, 25% repeated prefix, and 80% batch eligible. Cheapest that works is fine.",
  },
];

export const SAMPLE_WORKLOAD_INPUTS: Array<{
  label: string;
  workload: BackendWorkload;
}> = [
  {
    label: "Customer Support RAG",
    workload: {
      provider: "OpenAI",
      model: "gpt-6.3-astra",
      requests_per_month: 850000,
      avg_input_tokens: 2200,
      avg_output_tokens: 320,
      repeated_prefix_share: 60,
      batch_eligible_share: 15,
      quality_requirement: "good enough is fine",
      task_type: "RAG/Q&A",
    },
  },
  {
    label: "PR Code Review",
    workload: {
      provider: "Anthropic",
      model: "claude-sonnet-5-5",
      requests_per_month: 145000,
      avg_input_tokens: 4200,
      avg_output_tokens: 600,
      repeated_prefix_share: 45,
      batch_eligible_share: 30,
      quality_requirement: "good enough is fine",
      task_type: "code generation",
    },
  },
  {
    label: "Batch Document Triage",
    workload: {
      provider: "Google",
      model: "gemini-4-carbon",
      requests_per_month: 950000,
      avg_input_tokens: 1100,
      avg_output_tokens: 120,
      repeated_prefix_share: 30,
      batch_eligible_share: 80,
      quality_requirement: "cheapest that works",
      task_type: "classification/extraction",
    },
  },
];
