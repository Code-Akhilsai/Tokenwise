# TokenWise

**LLM API Cost Optimization Platform**

TokenWise helps developers and teams estimate LLM API spending, compare alternative models, and identify potential savings through model switching, prompt caching, batch processing, and committed-capacity discounts.

## Features

- **Workload management:** Add, analyze, update, and remove LLM workloads.
- **AI workload extraction:** Convert natural-language workload descriptions into structured data using Google Gemini.
- **Manual workload entry:** Configure workloads without AI extraction.
- **Cost analysis:** Calculate estimated monthly API spending and optimization savings.
- **Optimization breakdown:** Evaluate model switching, prompt caching, batch processing, and committed-capacity discounts.
- **Model recommendations:** Compare alternative models using pricing tiers and quality requirements.
- **Persistent reports:** Save and update analysis reports in Supabase.
- **Public report sharing:** Generate shareable report URLs.
- **Lead capture:** Collect email and optional company information after results are displayed.
- **Email delivery:** Send report links using Resend.
- **Usage budget tracking:** Track Gemini API usage against a daily budget.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express 5, TypeScript |
| Database | Supabase (PostgreSQL) |
| AI integration | Google Gemini API |
| Email delivery | Resend |
| Testing | Vitest |
| Version control | Git and GitHub |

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
  Cost Engine   Gemini API     Supabase
       |        Workload       Reports,
       |        Extraction     Leads,
       |                       Usage
       v
  Model Recommendation
       |
       v
  Optimization Results
       |
       v
  Report Sharing
       |
       v
   Resend Email
```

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

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/models` | Retrieve supported model pricing |
| POST | `/api/analyze` | Calculate workload costs and recommendations |
| POST | `/api/intake` | Extract workloads from natural-language descriptions |
| POST | `/api/reports` | Save an optimization report |
| PUT | `/api/reports/:shareId` | Update an existing report |
| GET | `/api/reports/:shareId` | Retrieve a public report |
| POST | `/api/leads` | Save lead information and send the report email |

## How It Works

1. Add a workload manually or describe it using the AI analyzer.
2. Review the extracted workload information.
3. Submit workloads to the backend for analysis.
4. The cost engine calculates current spending and potential savings.
5. Review alternative model recommendations.
6. Save the report and access its public sharing link.
7. Optionally submit contact information to receive the report by email.

## Cost Optimization

TokenWise evaluates four optimization approaches:

| Optimization | Description |
|---|---|
| Model switching | Estimates costs using cheaper models within the selected quality tier. |
| Prompt caching | Calculates savings from eligible repeated input tokens when cached pricing is available. |
| Batch processing | Applies configured batch discounts to eligible workload volume. |
| Committed capacity | Applies an assumed 20% discount to the remaining spend. |

Savings are calculated sequentially to avoid double-counting.

**Note:** Cost estimates depend on configured pricing data and assumptions. Actual provider billing may differ.

## Database

Supabase is used to persist:

- Optimization reports and share identifiers.
- Lead information associated with reports.
- Daily Gemini API usage and budget reservations.

Public report retrieval returns report information without exposing private lead details.

## Security and Usage Controls

- API credentials are stored in backend environment variables.
- Gemini requests are made from the backend.
- Workload, report, and lead inputs are validated.
- Rate limiting is configured for API, dashboard, and lead endpoints.
- Gemini API usage is tracked against a daily budget.
- Public report responses exclude private lead information.

## Documentation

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
- Deployment-specific environment variables must be configured before hosting.

## License

This project is currently distributed under the repository's configured license. See the repository for licensing details.