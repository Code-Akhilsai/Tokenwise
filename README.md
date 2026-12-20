# TokenWise

**LLM API Cost Optimization Platform**

TokenWise helps developers and teams understand their LLM API spending, compare alternative models, and identify potential savings through model switching, prompt caching, batch processing, and committed-capacity discounts.

**Live Application:** https://tokenwise123.netlify.app/

**Demo Video:** [Watch TokenWise Demo](https://drive.google.com/file/d/1NMaFbz-u0AQ12oSaVZLQtj71aPE1PKJi/view?usp=sharing)

**Repository:** https://github.com/Code-Akhilsai/Tokenwise

---

## Screenshots

### 1. Dashboard

<!-- Add your dashboard screenshot here -->

![TokenWise Dashboard](screenshots/dashboard.png)

### 2. Workload Analysis

<!-- Add your workload analysis screenshot here -->

![Workload Analysis](screenshots/workload-analysis.png)

### 3. Optimization Results

<!-- Add your optimization results screenshot here -->

![Optimization Results](screenshots/optimization-results.png)

---

## Features

- **Workload Management:** Add, analyze, update, and remove LLM workloads.
- **AI Workload Extraction:** Convert natural-language workload descriptions into structured data using Google Gemini.
- **Manual Workload Entry:** Configure workloads without AI extraction.
- **Cost Analysis:** Calculate estimated monthly API spending and potential optimization savings.
- **Optimization Breakdown:** Evaluate model switching, prompt caching, batch processing, and committed-capacity discounts.
- **Model Recommendations:** Compare alternative models using pricing tiers and quality requirements.
- **Report Persistence:** Save and update optimization reports in Supabase.
- **Public Report Sharing:** Generate shareable report URLs.
- **Lead Capture:** Collect email and optional company information after results are displayed.
- **Email Delivery:** Send report links using Resend.
- **Usage Budget Tracking:** Track Gemini API usage against a daily budget.
- **Data Cleanup:** Clear workloads and remove the corresponding saved report from Supabase.

## Technology Stack

| Layer           | Technology                           |
| --------------- | ------------------------------------ |
| Frontend        | React 19, Vite, TypeScript           |
| Styling         | Tailwind CSS 4                       |
| Backend         | Node.js, Express 5, TypeScript       |
| Database        | Supabase (PostgreSQL)                |
| AI Integration  | Google Gemini API                    |
| Email Delivery  | Resend                               |
| Testing         | Vitest                               |
| Version Control | Git and GitHub                       |
| Deployment      | Netlify (Frontend), Render (Backend) |

## Architecture

```text
                         User
                          |
                          v
                    React + Vite
                          |
                          v
                     Express API
                          |
             +------------+-------------+
             |            |             |
             v            v             v
         Cost Engine   Gemini API    Supabase
             |         Workload      Reports,
             |         Extraction    Leads,
             |                       Usage
             v
      Model Recommendation
             |
             v
      Optimization Results
             |
             v
       Report Persistence
             |
             v
        Public Sharing
             |
             v
        Resend Email

Dashboard Drafts
       |
       v
   localStorage
```

The frontend manages active dashboard drafts locally. Saved optimization reports, share identifiers, lead information, and usage records are persisted through the backend and Supabase.

## Project Structure

```text
Tokenwise/
├── Backend/
│   ├── data/
│   │   ├── modelPricing.ts
│   │   └── modelTaskSuitability.ts
│   ├── db/
│   │   └── supabase.ts
│   ├── middlewares/
│   │   └── rateLimiter.ts
│   ├── routes/
│   │   ├── analysisRoutes.ts
│   │   ├── intakeRoutes.ts
│   │   ├── leadRoutes.ts
│   │   └── reportRoutes.ts
│   ├── services/
│   │   ├── budgetService.ts
│   │   ├── costEngine.ts
│   │   ├── emailService.ts
│   │   ├── geminiService.ts
│   │   └── modelRecommendation.ts
│   ├── src/
│   │   └── server.ts
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
│
├── MODEL_TIERS.md
├── PRICING_SOURCES.md
├── BUILD_LOG.md
├── RETRO.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Supabase project
- Google Gemini API key
- Resend API key

### 1. Clone the repository

```bash
git clone https://github.com/Code-Akhilsai/Tokenwise.git
cd Tokenwise
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```env
PORT=3000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
FRONTEND_URL=http://localhost:5173
```

### 3. Start the backend

```bash
npm run dev
```

The backend normally runs at `http://localhost:3000`.

### 4. Install frontend dependencies

Open another terminal:

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

### 5. Start the frontend

```bash
npm run dev
```

Vite normally serves the application at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint                | Purpose                                              |
| ------ | ----------------------- | ---------------------------------------------------- |
| GET    | `/api/models`           | Retrieve supported model pricing                     |
| POST   | `/api/analyze`          | Calculate workload costs and recommendations         |
| POST   | `/api/intake`           | Extract workloads from natural-language descriptions |
| POST   | `/api/reports`          | Save an optimization report                          |
| PUT    | `/api/reports/:shareId` | Update an existing report                            |
| GET    | `/api/reports/:shareId` | Retrieve a public report                             |
| DELETE | `/api/reports/:shareId` | Delete a specific saved report                       |
| POST   | `/api/leads`            | Save lead information and send the report email      |

## How It Works

1. Add a workload manually or describe it using the AI analyzer.
2. Review the extracted workload information.
3. Submit workloads to the backend for analysis.
4. The cost engine calculates current spending and potential savings.
5. Review alternative model recommendations.
6. Save the report and access its public sharing link.
7. Optionally submit contact information to receive the report by email.
8. Manage or clear workloads when they are no longer needed.

## Cost Optimization

TokenWise evaluates four optimization approaches:

| Optimization       | Description                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Model Switching    | Estimates costs using cheaper models within the selected quality tier.                   |
| Prompt Caching     | Calculates savings from eligible repeated input tokens when cached pricing is available. |
| Batch Processing   | Applies configured batch discounts to eligible workload volume.                          |
| Committed Capacity | Applies an assumed 20% discount to the remaining spend.                                  |

Savings are calculated sequentially to avoid double-counting.

**Note:** Cost estimates depend on configured pricing data and assumptions. Actual provider billing may differ.

## Database and Data Persistence

Supabase is used to persist:

- Optimization reports and share identifiers.
- Lead information associated with reports.
- Daily Gemini API usage and budget reservations.

Active dashboard workload drafts are stored in browser `localStorage`. Saved optimization reports are persisted separately through the backend.

Public report retrieval returns report information without exposing private lead details.

## Design Decisions and Trade-offs

### 1. React with Vite and TypeScript

React provides a component-based frontend, while Vite offers a fast development and build workflow. TypeScript helps catch type-related errors during development.

**Trade-off:** Type definitions and build configuration require additional development effort compared with plain JavaScript.

### 2. Supabase for Report Persistence

Supabase provides PostgreSQL-based storage for optimization reports, share identifiers, leads, and usage tracking without requiring a separately managed database server.

**Trade-off:** Active dashboard drafts remain in localStorage because the application does not currently implement user authentication. This means drafts are browser-specific and are not synchronized across devices.

### 3. Gemini for Natural-Language Workload Extraction

Gemini converts user descriptions into structured workload information, reducing manual data entry.

**Trade-off:** AI extraction can produce incomplete or inaccurate values. Extracted information requires validation before cost analysis, and API usage must be controlled.

### 4. Sequential Cost Optimization

Optimization strategies are calculated sequentially to avoid counting the same savings multiple times.

**Trade-off:** Some pricing scenarios are simplified using configured assumptions, so estimated savings may differ from actual provider billing.

### 5. Public Report Sharing Through Share IDs

Shareable report URLs allow users to access and distribute optimization results without requiring an account.

**Trade-off:** Public sharing improves accessibility but does not provide authenticated ownership controls. Share IDs must be treated as sensitive links, and public access has associated security limitations.

## Security and Usage Controls

- API credentials are stored in backend environment variables.
- Gemini requests are made from the backend.
- Workload, report, and lead inputs are validated.
- Rate limiting is configured for API endpoints.
- Gemini API usage is tracked against a daily budget.
- Public report responses exclude private lead information.
- Report deletion is scoped to a specific share identifier.

**Security limitation:** The current application does not implement user authentication. A share ID is not proof of ownership, so public report access and deletion should not be treated as authenticated user operations.

## Testing and CI

- Backend tests are written using Vitest.
- Frontend and backend TypeScript compilation are checked.
- ESLint is used for code-quality checks.
- GitHub Actions runs automated build and test checks.

## Lighthouse Audit

Lighthouse audits were performed on December 20, 2026, using Chrome Lighthouse 13.6.0.

**Test environment:** Mobile emulation (Moto G Power), Slow 4G throttling, initial page load.

| Page         | Performance | Accessibility | Best Practices | SEO |
| ------------ | ----------: | ------------: | -------------: | --: |
| Landing Page |          98 |            96 |            100 |  82 |
| Dashboard    |          99 |            95 |             96 |  82 |

All three required Lighthouse targets were achieved:

- Performance: 85+
- Accessibility: 90+
- Best Practices: 90+

SEO improvements, including a missing meta description and invalid `robots.txt`, remain identified for future refinement.

## Documentation

- `BUILD_LOG.md` — Daily development progress and build notes.
- `RETRO.md` — Project retrospective and engineering reflections.
- `MODEL_TIERS.md` — Model tier catalog, coverage, and unresolved suitability evidence.
- `PRICING_SOURCES.md` — Provider pricing references, audit notes, and known limitations.

## Available Scripts

**Backend**

```bash
npm run dev
npm start
```

**Frontend**

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Known Limitations

- Pricing information requires periodic verification.
- Some providers have incomplete model-tier coverage.
- Benchmark suitability evidence is currently unavailable; unverified scores are not displayed.
- Context-length pricing, regional pricing, and some cache-write charges are not dynamically modeled.
- Committed-capacity savings use an assumed discount.
- The configured Resend test sender requires appropriate sender verification for general production email delivery.
- Active dashboard drafts are browser-specific because they use localStorage.
- User authentication and authenticated report ownership are not currently implemented.

## License

See the repository for licensing information.
