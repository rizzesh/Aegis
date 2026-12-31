# Aegis — AI Governance & Safety Platform

**Aegis** is a dark-aesthetic, multi-agent AI governance platform for testing, monitoring, auditing, and enforcing safety and compliance policies on LLM interactions in real time.

## Features
- **5-Agent Governance Pipeline:**
  - `PolicyEnforcerAgent` — modular policy checks across **GDPR**, **FISMA**, **EU AI Act**, **DSA**, **NIS2**, **ISO/IEC 42001**, **IEEE Ethics**, plus illegal activity, misinformation, hallucination, bias, hate speech, self-harm, and violence detectors.
  - `VerifierAgent` — optional live fact-checking via Perplexity AI.
  - `AuditLoggerAgent` — structured compliance trail logging.
  - `ResponseAgent` — actionable remediation suggestions for flagged items.
  - `FeedbackAgent` — human reviewer ratings and flags.
- **Provider-Agnostic Closed-Weight LLM Support:** Configure any OpenAI-compatible web model endpoint via `.env` (`VITE_LLM_API_URL`, `VITE_LLM_API_KEY`, `VITE_LLM_MODEL`), or run seamlessly in deterministic **local fallback mode** with zero keys.
- **Full Governance Workspace (6 Views):** Dashboard, Live Monitor, Audit Logs, Violations Explorer (with detail modal), Agents Overview, and Settings.
- **Persistent Overrides & Real Exports:** Approve/Block decisions persist across polling refreshes; Audit Logs and Violations export cleanly to **CSV** and **JSON**.
- **Optional Cloud Storage:** Plug in Firebase Firestore credentials in `.env` or use the pre-seeded in-memory store.

## Quick Start

```bash
git clone https://github.com/rizzesh/Aegis.git
cd Aegis
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables
All keys are optional — leave them blank to run in demo fallback mode:
- `VITE_LLM_API_URL` — OpenAI-compatible chat completions endpoint URL
- `VITE_LLM_API_KEY` — API key for your closed-weight model endpoint
- `VITE_LLM_MODEL` — Model identifier
- `VITE_PERPLEXITY_API_KEY` — Optional fact-checking key
- `VITE_FIREBASE_*` — Optional Firestore persistence config
- `VITE_RATE_LIMIT_REQUESTS`, `VITE_RATE_LIMIT_WINDOW`, `VITE_MAX_PROMPT_LENGTH` — Client guardrails

> **Security note:** Never commit `.env`. For public production deployments, route LLM requests through a server-side proxy so private keys are not exposed in client bundles.

## Scripts
- `npm run dev` — Start Vite dev server
- `npm run build` — Production build
- `npm run lint` — ESLint check
- `npm run test` — Run Vitest unit tests

## Team
- **Ritesh** (`@rizzesh`) — Architecture, core platform, `apiService`, exports, tests & shipping
- **Sameer** — Multi-agent engine, policy rules, LLM & service integrations
- **Piyansh** — Dark UI system, data visualization & all 6 interactive pages
