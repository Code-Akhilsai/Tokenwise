# TokenWise — Test Documentation

## 1. Testing Approach

TokenWise uses Vitest for backend unit testing and manual API/UI verification for application workflows.

Testing focuses on cost calculation accuracy, optimization savings, input validation, persistence, AI workload extraction, and public report privacy.

## 2. Cost Engine Tests

The following cost-engine scenarios were tested:

| Test | Expected result | Status |
|---|---|---|
| Current cost calculation | Correct cost based on request and token volume | Passed |
| Zero request volume | Zero current cost and zero savings | Passed |
| Zero repeated-prefix share | No prompt caching savings | Passed |
| Zero batch-eligible share | No batch savings | Passed |
| Combined optimization | Caching, batch and committed savings calculated sequentially | Passed |
| No double-counting | Each optimization applies to the remaining spend | Passed |

## 3. Workload and API Validation

| Test | Expected result | Status |
|---|---|---|
| Empty AI intake description | Request rejected with HTTP 400 | Passed |
| Description shorter than minimum length | Request rejected with HTTP 400 | Passed |
| Description exceeding 5,000 characters | Request rejected with HTTP 400 | Passed |
| Unsupported provider in report data | Request rejected with HTTP 400 | Passed |
| Invalid quality requirement | Request rejected with HTTP 400 | Passed |
| Percentage greater than 100 | Request rejected with HTTP 400 | Passed |
| Negative request volume | Request rejected with HTTP 400 | Passed |
| Missing required workload field | Request rejected with HTTP 400 | Passed |

## 4. AI Intake Tests

- Tested natural-language workload extraction using Google Gemini.
- Verified that extracted workload data could be reviewed and corrected before submission.
- Tested an unavailable backend scenario and confirmed that the frontend displays a connection error.
- Verified backend validation rules for extracted workload fields through code inspection.

The AI failure fallback was not separately tested with a running backend and an invalid Gemini API key.

## 5. Persistence and Report Tests

| Test | Expected result | Status |
|---|---|---|
| Save manually added workload | Workload and report data persist in Supabase | Passed |
| Save AI-generated workload | Workload persists after refresh | Passed |
| Reload dashboard | Previously saved data is restored | Passed |
| Generate public report | Shareable report URL is available | Passed |
| Open public report | Report data is displayed | Passed |
| Check public report privacy | Lead email and company details are not exposed | Passed |

## 6. Email Test

- Submitted a report email request using a verified Resend recipient.
- Confirmed that the report email was delivered successfully.
- General production email delivery with a verified custom sender domain remains pending.

## 7. Rate Limiting and Security Checks

- Inspected the backend rate-limiting middleware and route configuration.
- Verified configured limits: 30 requests per 15 minutes for AI intake, 200 for dashboard/API routes, and 5 for lead submissions.
- Confirmed that backend credentials are kept in environment variables.
- Confirmed that public report retrieval returns public report fields rather than lead contact details.

Rate limiting was inspected in code; no load or stress test was performed.

## 8. TypeScript and Build Checks

- Backend TypeScript compilation was checked using `npx tsc --noEmit`.
- Frontend production build was checked using the configured build script.
- Existing Vitest tests were run during development.

## 9. Known Testing Limitations

- No load or stress testing was performed.
- The AI failure fallback with an invalid Gemini key was not separately tested.
- Lighthouse performance, accessibility, and best-practice scores have not yet been verified.
- Production deployment and production email configuration are pending.

## 10. Summary

Core cost calculations, workload validation, report persistence, public sharing, and email delivery were tested during development. Remaining checks are primarily related to production deployment and performance verification.