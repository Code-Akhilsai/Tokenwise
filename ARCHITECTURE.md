# TokenWise — Architecture

## 1. System Overview

TokenWise is a full-stack web application that estimates LLM API costs and recommends cost-saving alternatives.

The application uses a React frontend, an Express backend, and Supabase for persistent storage. Google Gemini is used only to convert natural-language workload descriptions into structured data. Cost calculations and model recommendations are handled by deterministic backend logic.

## 2. Technology Stack

| Layer                  | Technology                     |
| ---------------------- | ------------------------------ |
| Frontend               | React 19, TypeScript, Vite     |
| Styling                | Tailwind CSS                   |
| Backend                | Node.js, Express 5, TypeScript |
| Database               | Supabase (PostgreSQL)          |
| AI workload extraction | Google Gemini                  |
| Email delivery         | Resend                         |
| Testing                | Vitest                         |

## 3. High-Level Architecture

```text
User
 |
 v
React Frontend
 |
 | REST API requests
 v
Express Backend
 |
 +--------------------+
 |                    |
 v                    v
Cost Engine       Gemini Service
 |                    |
 v                    v
Model              Structured
Recommendations    Workload Data
 |                    |
 +---------+----------+
           |
           v
      Supabase
           |
           v
      Reports / Leads
           |
           v
       Resend Email
```

## 4. Main Application Flow

### Workload Input

Users can add workloads manually or describe them in natural language.

- Manual input is validated and sent to the backend.
- AI intake sends the description to the Gemini service.
- Gemini returns structured workload data.
- The application validates the extracted data before the user reviews and adds it.

### Cost Analysis

The backend cost engine calculates current monthly spending using request volume, input tokens, output tokens, and model pricing.

The recommendation engine compares eligible models based on the selected quality requirement and estimated cost.

### Optimization

The application estimates savings through:

1. Model switching.
2. Prompt caching.
3. Batch processing.
4. Committed-capacity discounts.

Optimization calculations are applied sequentially to avoid counting the same savings more than once.

### Report Persistence and Sharing

The backend stores report data in Supabase. Each saved report receives a unique share ID.

Users can open a public report URL. Public report responses expose report information without exposing lead contact details.

### Email Capture

After viewing results, users can submit their email address and optional company details. The backend stores the lead in Supabase and uses Resend to send the report link.

## 5. Backend Structure

```text
Backend/
├── data/          # Model pricing and suitability data
├── db/            # Supabase client
├── middlewares/   # API rate limiting
├── routes/        # API endpoints
├── services/      # Cost, recommendation, Gemini, email and budget logic
└── src/           # Express server entry point
```

## 6. Frontend Structure

```text
Frontend/
└── src/
    ├── components/  # Reusable UI components
    ├── pages/       # Landing, dashboard and report pages
    └── services/    # Backend API communication
```

## 7. External Services

- **Supabase:** Stores reports, leads and Gemini daily usage information.
- **Google Gemini:** Extracts structured workload information from natural-language input.
- **Resend:** Sends report links through email.

## 8. Security and Validation

- Provider API keys and database credentials are kept in backend environment variables.
- Backend routes validate incoming workload, report and lead data.
- API rate limits are applied to protect backend endpoints.
- Gemini intake has a database-backed daily usage budget.
- Public report responses exclude lead contact information.

## 9. Design Decisions

- Cost calculations are deterministic rather than AI-generated, making estimates reproducible.
- Gemini is limited to workload extraction rather than financial calculations.
- Supabase provides persistent PostgreSQL storage without requiring a separate database server.
- Public report links allow sharing without requiring users to create accounts.

## 10. Deployment Status

TokenWise is deployed and accessible through its production frontend.

- **Frontend:** https://tokenwise123.netlify.app/
- **Backend:** Deployed separately and accessed through the frontend API configuration.
- **Database:** Supabase PostgreSQL.
- **CI:** GitHub Actions runs frontend build, backend TypeScript checks, and automated tests.

The production application has been deployed and its core workflows have been manually verified.
