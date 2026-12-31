# Aegis — App Map

| Path | Responsibility |
|---|---|
| `src/types/index.ts` | Shared TypeScript contracts for interactions, violations, agents, logs, stats |
| `src/utils/inputSanitizer.ts` | Strips unsafe HTML/scripts and validates prompt length |
| `src/utils/rateLimiter.ts` | Sliding-window client-side rate limiter |
| `src/utils/exportUtils.ts` | CSV & JSON download helpers |
| `src/config/firebase.ts` | Optional Firebase Firestore initialization |
| `src/config/perplexity.ts` | Optional Perplexity API configuration |
| `src/lib/llmClient.ts` | Configurable OpenAI-compatible closed-weight LLM client + fallback |
| `src/services/firestoreService.ts` | Firestore CRUD wrapper |
| `src/services/perplexityService.ts` | Live fact-checking verification helper |
| `src/agents/policies/*` | Modular regulatory, framework, and safety detectors |
| `src/agents/*` | 5 governance agents + registry (`index.ts`) |
| `src/api/mockApi.ts` | Pre-seeded local store & dashboard stats computation |
| `src/api/apiService.ts` | Unified orchestration entry point (mock ↔ Firestore) |
| `src/hooks/useToast.ts` | Toast notification state hook |
| `src/components/*` | Sidebar, Disclaimer, Status cards, Chart, PromptTester, InteractionCard, Badges |
| `src/pages/*` | Dashboard, LiveMonitor, AuditLogs, Violations, Agents, Settings |
| `tests/*` | Vitest unit & pipeline tests |
