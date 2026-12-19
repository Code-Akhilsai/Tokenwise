# TokenWise — Landing Page Copy

## 1. Hero Section

**Eyebrow:** LLM Cost Intelligence

**Headline:** Your LLM bill has a cheaper version.

**Description:** TokenWise analyzes your LLM workloads and estimates potential savings from model switching, prompt caching, batch processing, and committed capacity.

**Primary CTA:** Add a workload

**Secondary CTA:** Try the calculator

Both CTAs lead users toward the dashboard or calculator section as implemented on the landing page.

## 2. Product Preview

**Title:** Workloads

**Description:** Manage LLM workloads, inspect model recommendations, and understand where your API spending goes.

The dashboard preview demonstrates:
- Workload information.
- Current model costs.
- Alternative model recommendations.
- Estimated monthly savings.
- Optimization breakdowns.

**Implementation note:** The landing-page dashboard preview uses illustrative sample data. It should not be presented as live user data.

## 3. Cost Comparison

**Eyebrow:** Same workload, three prices

**Heading:** The workload above, before and after.

**Description:** Compare estimated costs for the same workload using different models and commitment assumptions.

The comparison demonstrates:
- Current model cost.
- Estimated cost with committed capacity.
- Estimated cost using an alternative model.

The example uses illustrative workload values. It does not establish that the alternative model has equivalent output quality.

**Important:** Keep the note explaining that verified benchmark evidence is unavailable for the illustrated model switch.

## 4. Interactive Calculator

**Eyebrow:** Calculator

**Heading:** Price your own workload.

**Description:** Choose a model, adjust request volume and token usage, and estimate monthly API costs.

Users can adjust:
- Current model.
- Requests per month.
- Average input tokens.
- Average output tokens.
- Batch eligibility.

The calculator displays:
- Estimated monthly cost.
- Cheapest option among the listed models.
- Estimated potential savings.

**Pricing disclaimer:** The calculator uses illustrative list prices for its six displayed models. Its estimates are separate from the backend cost engine and should not be represented as live backend calculations.

## 5. AI Workload Analyzer

**Eyebrow:** AI Workload Cost Analyzer

**Heading:** Describe it. Review it. Price it.

**Description:** Describe your workload in plain English. TokenWise extracts structured workload details so you can review and correct them before calculating costs.

The analyzer demonstrates:
- Natural-language workload intake.
- Gemini-powered field extraction.
- Structured workload details.
- User review before calculation.

The AI assists with workload extraction. Cost calculations and optimization recommendations are handled by deterministic application logic.

## 6. Optimization Features

**Heading:** Where the savings come from.

### A cheaper model

Compare the current model with lower-cost alternatives and view estimated monthly cost differences.

### Caching, batch, and commitments

Estimate the potential savings from individual optimization strategies and their combined effect.

### Model pricing catalog

Compare supported models using the pricing information maintained in the application catalog.

**Implementation note:** Do not describe the catalog as automatically synchronized or live unless automatic price synchronization is actually implemented.

## 7. Final Call to Action

**Heading:** Add your first workload.

**Button:** Get started

The button navigates to the existing dashboard route (`/dashboard`).

## 8. Footer

**Copyright:** © 2026 TokenWise

**Footer labels:** Privacy · Terms

## 9. Implementation Notes

- The landing page includes an interactive cost calculator.
- The calculator uses six hardcoded model entries with illustrative list prices.
- The dashboard preview contains illustrative sample data.
- The AI analyzer uses Gemini for workload extraction.
- The cost engine and recommendation calculations are handled by backend application logic.
- The landing page should not imply that its calculator uses live backend pricing.
- The landing page should not imply that sample dashboard figures are real customer data.
- The model-switch example should not claim equivalent quality without verified benchmark evidence.
- Primary calls to action should navigate to the appropriate dashboard or calculator destination.
- The final Get started CTA links to `/dashboard`.