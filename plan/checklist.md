---
status: approved
---
# Build checklist (33-Commit Team Tracker)

## Phase 0 — Ritesh (Foundation: R1–R4)
- [ ] R1. Scaffold Aegis Vite + React + TS + Tailwind + Vitest project
- [ ] R2. Add `planfirst` docs (`plan/scope.md`, `plan/prd.md`, `plan/spec.md`, `plan/checklist.md`)
- [ ] R3. Define strict domain types & agent contracts (`src/types/index.ts`)
- [ ] R4. Add prompt sanitizer and rate limiter (`src/utils/inputSanitizer.ts`, `src/utils/rateLimiter.ts`)

## Phase 1 — Parallel Build (Shell, Engine & UI Primitives)
- [ ] R5. Build dark-aesthetic app shell, `Sidebar`, and `Disclaimer`
- [ ] R6. Add CSV & JSON export utilities (`src/utils/exportUtils.ts`)
- [ ] S1. Build seeded in-memory mock API store (`src/api/mockApi.ts`)
- [ ] S2. Add Firebase and Perplexity config loaders (`src/config/*`)
- [ ] S3. Implement Firestore persistence service (`src/services/firestoreService.ts`)
- [ ] S4. Add configurable OpenAI-compatible LLM client (`src/lib/llmClient.ts`)
- [ ] S5. Implement Perplexity real-time fact-checking service (`src/services/perplexityService.ts`)
- [ ] S6. Implement GDPR, FISMA, and EU AI Act rules (`src/agents/policies/regulatoryRules.ts`)
- [ ] S7. Implement DSA, NIS2, ISO 42001, and IEEE Ethics rules (`src/agents/policies/frameworkRules.ts`)
- [ ] S8. Implement safety/bias/misinfo detectors & `PolicyEnforcerAgent`
- [ ] S9. Implement `VerifierAgent`
- [ ] S10. Implement `AuditLoggerAgent`, `ResponseAgent`, `FeedbackAgent`, and `agents/index.ts`
- [ ] P1. Build `useToast` hook & `ToastContainer`
- [ ] P2. Build `LoadingSpinner`, `EmptyState`, `SafetyBadge`, `AgentBadge`
- [ ] P3. Build `LlmStatus`, `PerplexityStatus`, `FirebaseStatus`
- [ ] P4. Build `StatsCard` and dark-styled Chart.js `ViolationChart`
- [ ] P5. Build `PromptTester` with curated governance prompts
- [ ] P6. Build `InteractionCard` with violation details and feedback actions

## Phase 2 — Integration & Live Pages
- [ ] R7. Build unified `apiService` preserving all agent violations
- [ ] R8. Add persistent status overrides and live dashboard activity feeds
- [ ] P7. Implement `Dashboard` page
- [ ] P8. Implement `LiveMonitor` page
- [ ] P9. Implement `AuditLogs` page with filters & CSV/JSON export
- [ ] P10. Implement `Violations` explorer page & detail modal
- [ ] P11. Implement `Agents` overview, `Settings` page, and final `App.tsx` route wiring

## Phase 3 — Tests & Ship
- [ ] S11. Add unit tests for policy rules & multi-agent pipeline
- [ ] R9. Add unit tests for sanitizer, rate limiter & exports
- [ ] R10. Update `checklist.md`, write `plan/learning.md` and `plan/app-map.md`
- [ ] R11. Write public `README.md`, deploy config, `plan/demo-script.md`, and run secrets check

Notes per step go on the same line after the work is run and checked.
