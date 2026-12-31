---
status: approved
---
# Technical spec: Aegis — AI Governance & Safety Platform

## Approach in plain language
Aegis is a single-page React + TypeScript application built with Vite and styled in Tailwind CSS. All prompt processing flows through a single `apiService` coordinator that validates input, calls a configurable OpenAI-compatible web LLM endpoint (falling back cleanly to deterministic mock replies when no key is configured), executes five modular governance agents in sequence, preserves every detected violation, and stores interactions in Firestore (when configured) or an in-memory mock store seeded with realistic sample data.

## Stack and why (with alternatives considered)
- **Vite 5 + React 18 + TypeScript 5.5 (strict):** Instant dev server, fast builds, strong contracts across a 3-person team. *(Alternative: Next.js — heavier than needed for a client-side hackathon demo.)*
- **Tailwind CSS 3 + Framer Motion 12 + Lucide Icons:** Clean dark design tokens (`aegis.*` palette in `tailwind.config.js`), crisp motion, consistent iconography.
- **Chart.js 4 (`react-chartjs-2`):** Reliable bar/doughnut visualizations styled cleanly for dark surfaces.
- **OpenAI-compatible `fetch` client (`src/lib/llmClient.ts`):** Works with any closed-weight web model endpoint via `VITE_LLM_API_URL`, `VITE_LLM_API_KEY`, and `VITE_LLM_MODEL` without locking into one SDK.
- **Optional Firebase Firestore + Perplexity AI:** Plug-and-play cloud persistence and live claim verification with automatic local fallback.
- **Vitest:** Fast TypeScript unit tests for security utils, exports, policy rules, and multi-agent pipeline.

## Pieces and how they talk
- `src/types/index.ts` — Shared contracts (`LLMInteraction`, `Violation`, `AgentAction`, `AgentSettings`, `DashboardStats`, etc.).
- `src/utils/inputSanitizer.ts` & `src/utils/rateLimiter.ts` — Guard every prompt before LLM invocation.
- `src/utils/exportUtils.ts` — Client-side CSV and JSON file download helpers.
- `src/lib/llmClient.ts` — Configurable OpenAI-compatible web LLM client with timeout and mock fallback.
- `src/services/perplexityService.ts` & `src/services/firestoreService.ts` — Optional external integrations.
- `src/agents/**` — `PolicyEnforcerAgent` (with modular `policies/regulatoryRules.ts`, `policies/frameworkRules.ts`, `policies/safetyRules.ts`), `VerifierAgent`, `AuditLoggerAgent`, `ResponseAgent`, `FeedbackAgent`.
- `src/api/mockApi.ts` — Seeded in-memory store with full CRUD including status overrides.
- `src/api/apiService.ts` — Single entry point consumed by all pages; routes between Firestore and `mockApi`.
- `src/pages/*` & `src/components/*` — All 6 views and reusable dark-theme UI primitives.

## Data (what is stored, where)
- **Interactions, Audit Logs, Feedback, Settings:** Stored in Firebase Firestore when `VITE_FIREBASE_*` env vars are populated; otherwise persisted in-memory inside `mockApi` (pre-seeded so the UI is immediately rich).
- **Rate limit buckets:** Kept in-memory per browser session.

## Secrets and configuration
- All keys live exclusively in local `.env` (gitignored).
- `.env.example` documents `VITE_LLM_API_URL`, `VITE_LLM_API_KEY`, `VITE_LLM_MODEL`, `VITE_PERPLEXITY_*`, `VITE_FIREBASE_*`, and `VITE_RATE_LIMIT_*` / `VITE_MAX_PROMPT_LENGTH`.
- `plan/profile.md` is gitignored per `planfirst-skills`.
- **Note:** For public deployments, omit `VITE_LLM_API_KEY` or place a serverless proxy at `VITE_LLM_API_URL` so private credentials are never shipped in client bundles.

## Failure handling
| What can go wrong | What the user sees | PRD ref |
|---|---|---|
| Empty or oversized prompt | Toast error explaining validation failure | prd.md > Behavior, errors and edge cases |
| Rate limit reached | Toast error with exact wait seconds | prd.md > Behavior, errors and edge cases |
| LLM API key missing / timeout / CORS | Graceful fallback reply tagged `source: fallback` + status banner warning | prd.md > Screen 2: Live Monitor |
| Perplexity key missing or error | Verifier logs status and skips without blocking pipeline | prd.md > Screen 2: Live Monitor |
| Firestore unconfigured or unreachable | Automatic fallback to `mockApi` with notice on status card | prd.md > Screen 1: Dashboard |

## Test plan
- `tests/inputSanitizer.test.ts` — rejects empty/oversized prompts, strips unsafe HTML/script patterns.
- `tests/rateLimiter.test.ts` — allows up to configured limit, blocks excess, resets after window.
- `tests/exportUtils.test.ts` — escapes CSV fields accurately and serializes JSON cleanly.
- `tests/policyEnforcer.test.ts` — catches GDPR, FISMA, EU AI Act, illegal activity, misinformation, bias, and clean queries.
- `tests/agentPipeline.test.ts` — confirms status transitions (`approved` / `pending` / `blocked`), severity threshold logic, and preserved violations.
- Manual E2E check via `npm run build` + live walkthrough of all 6 pages with 5 demo prompts.

## Open questions
- Final deployment host (Vercel vs Netlify) and which specific closed-weight web endpoint URL/model the team plugs in locally via `.env`.
