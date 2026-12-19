# TokenWise — Metrics

## 1. North Star Metric

**Monthly LLM spend analyzed with actionable optimization opportunities.**

TokenWise is a lead-generation tool that helps developers and engineering teams understand their LLM costs. Users may only need it a few times a year, so daily active users would not represent meaningful product value.

The North Star metric focuses on the amount of LLM spending users analyze and whether the analysis identifies realistic opportunities to reduce that spending.

## 2. Three Input Metrics

1. **Completed workload analyses:** Number of users who successfully submit workload details and receive a cost report. This measures whether users reach the product's main value.
2. **Reports with actionable savings:** Number of reports where the cost engine identifies at least one applicable optimization opportunity. This measures whether the product provides useful results rather than just calculations.
3. **Report-to-lead conversion:** Percentage of users who submit their email after viewing their results. This measures whether the analysis creates enough value for users to continue the conversation.

## 3. What I Would Instrument First

I would first track the core funnel:

- Landing-page visits.
- Workload analysis started and completed.
- Reports successfully generated.
- Estimated current spend and optimized spend per report.
- Email submissions after results.
- Public report shares.

I would also monitor Gemini API cost per successful intake request and API failures to ensure the product remains economical and reliable.

Supabase already stores report data, lead submissions, and daily Gemini usage reservations and actual costs. These provide a starting point for measuring product activity. A dedicated privacy-conscious analytics solution would be needed for reliable visitor and funnel measurement.

## 4. What Would Make Me Change Direction?

As an initial validation threshold, if fewer than 10% of 100 completed workload analyses resulted in users submitting their email, I would reconsider the target audience, report presentation, and value proposition.

This is a proposed decision threshold, not an observed conversion rate.

The goal is to measure genuine user value and qualified interest rather than optimize vanity metrics such as page views or daily active users.
