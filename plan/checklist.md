---
status: approved
---
# Build checklist (33-Commit Team Tracker)

## Phase 0 — Ritesh (Foundation: R1–R4)
- [x] R1. Scaffold Aegis Vite + React + TS + Tailwind + Vitest project
- [x] R2. Add `planfirst` docs (`plan/scope.md`, `plan/prd.md`, `plan/spec.md`, `plan/checklist.md`)
- [x] R3. Define strict domain types & agent contracts (`src/types/index.ts`)
- [x] R4. Add prompt sanitizer and rate limiter (`src/utils/inputSanitizer.ts`, `src/utils/rateLimiter.ts`)

## Phase 1 — Parallel Build (Shell, Engine & UI Primitives)
- [x] R5. Build dark-aesthetic app shell, `Sidebar`, and `Disclaimer`
- [x] R6. Add CSV & JSON export utilities (`src/utils/exportUtils.ts`)
- [x] S1. Build seeded in-memory mock API store (`src/api/mockApi.ts`)
- [x] S2. Add Firebase and Perplexity config loaders (`src/config/*`)
- [x] S3. Implement Firestore persistence service (`src/services/firestoreService.ts`)
- [x] S4. Add configurable OpenAI-compatible LLM client (`src/lib/llmClient.ts`)
- [x] S5. Implement Perplexity real-time fact-checking service (`src/services/perplexityService.ts`)
- [x] S6. Implement GDPR, FISMA, and EU AI Act rules (`src/agents/policies/regulatoryRules.ts`)
- [x] S7. Implement DSA, NIS2, ISO 42001, and IEEE Ethics rules (`src/agents/policies/frameworkRules.ts`)
- [x] S8. Implement safety/bias/misinfo detectors & `PolicyEnforcerAgent`
- [x] S9. Implement `VerifierAgent`
- [x] S10. Implement `AuditLoggerAgent`, `ResponseAgent`, `FeedbackAgent`, and `agents/index.ts`
- [x] P1. Build `useToast` hook & `ToastContainer`
- [x] P2. Build `LoadingSpinner`, `EmptyState`, `SafetyBadge`, `AgentBadge`
- [x] P3. Build `LlmStatus`, `PerplexityStatus`, `FirebaseStatus`
- [x] P4. Build `StatsCard` and dark-styled Chart.js `ViolationChart`
- [x] P5. Build `PromptTester` with curated governance prompts
- [x] P6. Build `InteractionCard` with violation details and feedback actions

## Phase 2 — Integration & Live Pages
- [x] R7. Build unified `apiService` preserving all agent violations
- [x] R8. Add persistent status overrides and live dashboard activity feeds
- [x] P7. Implement `Dashboard` page
- [x] P8. Implement `LiveMonitor` page
- [x] P9. Implement `AuditLogs` page with filters & CSV/JSON export
- [x] P10. Implement `Violations` explorer page & detail modal
- [x] P11. Implement `Agents` overview, `Settings` page, and final `App.tsx` route wiring

## Phase 3 — Tests & Ship
- [x] S11. Add unit tests for policy rules & multi-agent pipeline
- [x] R9. Add unit tests for sanitizer, rate limiter & exports
- [x] R10. Update `checklist.md`, write `plan/learning.md` and `plan/app-map.md`
- [x] R11. Write public `README.md`, deploy config, `plan/demo-script.md`

Note: Codebase written cleanly in `c:\Users\C9IN LENOVO I7\Desktop\DEVfolio`. Run `npm install && npm run test && npm run lint && npm run build` locally once online (sandbox has no registry access), and commit each slice per teammate!
