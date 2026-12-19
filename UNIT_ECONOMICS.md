# TokenWise — Unit Economics

## 1. Business Model

TokenWise is designed as a free LLM cost analysis and optimization tool. Its primary goal is to help developers and businesses understand their LLM API spending and identify opportunities to reduce costs.

The initial business model is a lead-generation and product-discovery model rather than a subscription-first product.

Users can analyze workloads and view optimization recommendations without creating an account. After viewing results, they can optionally submit their email address and company details to receive their report.

A potential future revenue source is qualified referrals to LLM cost optimization and infrastructure providers, including Meterline. Any referral or partnership model would require an agreed commercial arrangement.

## 2. Main Operating Costs

| Cost component | Current approach |
|---|---|
| Frontend hosting | Free-tier hosting, such as Vercel or Netlify |
| Backend hosting | Free-tier hosting where available |
| Database | Supabase free tier, subject to its usage limits |
| AI workload extraction | Google Gemini API, charged by token usage |
| Email delivery | Resend, subject to its free-tier limits |
| Domain | Domain registration cost, if applicable |

These services may introduce charges as usage increases. Free-tier availability and limits can change.

## 3. AI Cost per Request

TokenWise uses Gemini only for natural-language workload extraction. Cost calculations and recommendations run through deterministic backend code and do not require an additional AI call.

The current implementation uses the following assumed Gemini prices:

- Input: $0.30 per million tokens.
- Output: $2.50 per million tokens.

Actual request cost depends on prompt size and generated output.

The backend estimates request cost before generation, reserves the amount against a daily budget, and settles it using returned usage information when available.

A daily AI budget limit of $5 is configured to control potential API spending.

## 4. Revenue and Conversion Assumptions

There is currently no verified revenue, paying customer base, or conversion rate.

For future planning, TokenWise could evaluate the following illustrative funnel:

1. A visitor arrives through search, developer communities, or referrals.
2. The visitor analyzes an LLM workload.
3. The visitor saves or shares the report.
4. The visitor optionally submits contact details.
5. A qualified business lead may be referred to a relevant optimization provider.

These are proposed stages, not measured conversion results.

## 5. Scalability Considerations

The deterministic cost engine has no per-request AI expense. The main variable costs are Gemini intake, hosting, database usage, and email delivery.

As traffic grows, TokenWise would need to monitor AI usage, database capacity, email volume, and hosting limits. Rate limiting and daily AI budget reservations are already implemented to reduce unexpected usage.

Potential future improvements include caching model pricing data, monitoring API usage, and introducing paid business features if users demonstrate demand.

## 6. Current Economic Position

TokenWise is currently a development-stage project with no verified revenue or customer acquisition data. Its immediate objective is to validate whether developers and businesses find workload cost analysis useful.

The current free-tier architecture keeps initial operating costs low, but profitability cannot be established until real usage, conversion, infrastructure costs, and any referral revenue are measured.