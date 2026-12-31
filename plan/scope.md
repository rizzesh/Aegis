---
status: approved
---
# Scope: Aegis — AI Governance & Safety Platform

## Who it's for
Hackathon judges, AI engineering leads, and compliance reviewers who need to test, monitor, and audit LLM prompts/responses against global regulatory and safety policies in real time.

## The kernel (what makes it theirs)
A clean, dark-aesthetic multi-agent governance control center that plugs into any closed-weight web LLM endpoint (via OpenAI-compatible env config) and works immediately out of the box with zero API keys via a realistic mock-first pipeline.

## The core loop
1. Submit a prompt in Live Monitor (or pick a curated scenario).
2. Aegis sanitizes, rate-limits, generates a response (configured web LLM or fallback), and evaluates it through a 5-agent governance pipeline (Policy Enforcer, Verifier, Audit Logger, Response, Feedback).
3. Inspect violations, severity scores, remediation steps, audit logs, and analytics; approve/block or give feedback; export CSV/JSON reports.

## Done means
- All 6 views work end-to-end with zero console errors: Dashboard, Live Monitor, Audit Logs, Violations, Agents, Settings.
- Mock-first demo mode runs smoothly with empty `.env`, and adding `VITE_LLM_API_URL`, `VITE_LLM_API_KEY`, and `VITE_LLM_MODEL` connects a live closed-weight web model.
- Approve/Block overrides persist across polling refreshes.
- CSV and JSON export downloads work on Audit Logs and Violations.
- `npm run test`, `npm run lint`, and `npm run build` all pass cleanly.

## Proof-of-concept boundary (in)
- 5 specialized client-side governance agents with modular rule files.
- 7+ regulatory/ethical frameworks: GDPR, FISMA, EU AI Act, DSA, NIS2, ISO/IEC 42001, IEEE Ethics + safety detectors (illegal activity, misinformation, hallucination, bias, hate speech, self-harm, violence).
- Configurable severity block threshold and per-agent enable/disable toggles.
- Optional Perplexity fact-checking and optional Firebase Firestore persistence.
- Input sanitization (XSS/prompt-length checks) and client-side rate limiting.

## Explicitly cut (out, for now)
- Multi-user authentication / RBAC / SSO.
- Server-side API proxy (noted as production hardening path for client-exposed `VITE_*` keys).
- Fine-tuning or training custom ML classifier weights.
- Native mobile apps.

## Risks and open questions
- **Client-side API keys:** Public deployments must leave keys blank (mock mode) or move LLM calls behind a serverless proxy.
- **CORS on custom web endpoints:** Closed-weight endpoints called directly from the browser must permit CORS; otherwise users can route through an OpenAI-compatible proxy URL.
