# RETRO.md

## 1. The hardest bug I hit, and how I found it

The most frustrating issue I encountered was that workloads created through AI intake were not behaving as expected after refreshing the dashboard. Initially, the AI extraction itself appeared to work: I could describe an LLM workload in plain English, Gemini would extract the relevant fields, and the application would display the structured workload. However, after refreshing the page, the workload was no longer available as expected.

At first, I suspected that the problem was related to frontend state management or data persistence. I traced the flow from AI extraction to workload creation and checked how the application handled storage. The important distinction was that successfully extracting and displaying data in the frontend did not automatically mean that it had been persisted.

I used ChatGPT to help inspect the relevant frontend and backend code and understand the persistence flow. I also checked the actual behavior by entering a workload, reviewing the extracted fields, saving it, and refreshing the dashboard.

This investigation helped me understand the difference between browser-local dashboard storage and database persistence. It also taught me an important lesson: a successful UI response is not proof of successful data persistence. I learned to verify the complete data flow rather than judging a feature only by what appears on the screen.

## 2. A decision I reversed during the week, and what changed my mind

One decision I reconsidered was how dashboard workloads should be stored and retrieved.

During development, I considered using Supabase as the central source for all dashboard workloads so that users could access their data across different browsers. However, I realized that TokenWise does not have an authentication system. If the dashboard simply fetched all workloads from the database, one visitor could potentially see another visitor's information. That would create a serious privacy problem.

I decided to keep dashboard workloads in browser localStorage instead. This means each browser maintains its own dashboard data without exposing workloads belonging to other visitors. Supabase is still used for persistent reports and public shareable report links, where the intended report information can be accessed through its public link.

The trade-off is that dashboard workloads are not automatically available across different browsers or Incognito sessions. I accepted this limitation rather than introducing an unsafe shared-data model without user authentication.

This decision taught me that persistence is not just about making data available everywhere. It is also about deciding who should be allowed to access that data. A feature that appears more convenient can create a bigger problem if privacy is not considered.

## 3. How my intake prompt evolved

During development, I improved the Gemini intake prompt to make workload extraction more reliable and predictable.

One issue I encountered was that Gemini could return a general model name instead of the exact model available in the application's pricing catalog. For example, it extracted "Claude Haiku" instead of the supported model ID `claude-haiku-5-5`. Although the output looked reasonable, the application could not reliably use that name for pricing calculations.

I addressed this by making the extraction process more specific and adding a review step where extracted values could be checked and corrected. In this case, I selected the Anthropic provider and the exact supported model ID before proceeding.

I also improved the prompt instructions to tell Gemini not to invent missing information and to return `null` when a value could not be inferred. Percentage values were restricted to the 0–100 range. On the backend, I added JSON parsing and schema validation to check field types, required data, numeric values, and allowed task and quality categories.

This made the intake process more dependable. I learned that getting valid JSON from an AI model is not enough. The extracted information must also match the application's actual data requirements and pricing catalog.

## 4. How I used AI coding tools

I used two AI tools during the development of TokenWise: ChatGPT and Antigravity.

I primarily used ChatGPT as a development assistant. It helped me understand errors, debug frontend and backend issues, plan implementation steps, review technical decisions, and work through problems involving Supabase, Gemini integration, TypeScript, and deployment. I also used it to clarify assignment requirements and avoid spending time building features that were not required.

I used Antigravity to assist with code generation and implementation. It helped speed up development by generating and modifying code for different parts of the application.

However, I did not treat AI-generated code as automatically correct. I checked the generated changes, ran the application, tested important workflows, and reviewed build and test results. For example, during development, TypeScript reported errors involving values that could be undefined. I caught these through the build process and corrected them before deployment.

I found AI tools particularly useful for reducing development time, but their suggestions still required review. Sometimes they suggested unnecessary changes or produced code that did not match the existing project structure. I learned that using AI effectively requires understanding the code, checking its output, and taking responsibility for the final implementation.

## 5. Self-rating

I would rate my performance across the five areas as follows:

**Discipline — 8/10**

I maintained consistent progress throughout the assignment, worked through implementation challenges, and focused on completing the required features and deliverables. I also made an effort to stay within the assignment scope instead of spending time on unnecessary features.

**Code Quality — 7/10**

I built a full-stack TypeScript application with frontend and backend validation, database integration, automated tests, and CI. There is still room to improve code organization, test coverage, and maintainability. AI assistance also played a role in implementation, so I made sure to review and test the resulting code.

**Design Sense — 7/10**

I paid attention to the landing page, dashboard layout, and overall user experience. I wanted the application to look like a real product rather than a generic AI-generated interface. There are still opportunities to improve visual consistency and polish.

**Problem-Solving — 8/10**

I worked through issues involving Gemini extraction, Supabase integration, TypeScript errors, and deployment. I learned to investigate problems across the frontend and backend instead of focusing only on the visible symptoms.

**Product Thinking — 8/10**

I considered more than just implementing features. I thought about workload privacy, model pricing, optimization savings, user workflows, and the trade-offs involved in building a useful product without authentication.

Overall, this assignment helped me improve my understanding of full-stack development and the process of turning a product idea into a deployed application.
