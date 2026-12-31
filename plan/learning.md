# Aegis — Learning Summary (`plan-build` wrap-up)

- **What was built:** A full 6-page AI governance control center (`Dashboard`, `Live Monitor`, `Audit Logs`, `Violations`, `Agents`, `Settings`) backed by a 5-agent policy pipeline, OpenAI-compatible closed-weight LLM client, optional Perplexity & Firebase integrations, persistent reviewer overrides, and real CSV/JSON exports.
- **Key decisions made:**
  - Clean Aegis brand and dark obsidian/slate aesthetic (`#090D16` / `#0F1623` / `#1E293B`).
  - Provider-agnostic LLM configuration (`VITE_LLM_API_URL`, `VITE_LLM_API_KEY`, `VITE_LLM_MODEL`) with automatic local demo fallback.
  - Modular policy rule files (`regulatoryRules.ts`, `frameworkRules.ts`, `safetyRules.ts`) so three teammates can work without merge conflicts.
- **What we practiced:** Strict TypeScript contracts across a 3-person team, atomic Conventional Commits, mock-first architecture for reliable hackathon demos, and unit testing with Vitest.
- **What to try next:** Place a serverless proxy in front of `VITE_LLM_API_URL` for production key isolation, add auth/RBAC, and build a visual custom-policy editor.
