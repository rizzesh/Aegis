---
status: approved
---
# PRD: Aegis — AI Governance & Safety Platform

## Summary (one paragraph)
Aegis is a clean, dark-aesthetic AI governance web application that lets users submit prompts, run responses through a five-agent safety and compliance pipeline, review regulatory violations with severity scores and remediation guidance, override decisions persistently, configure agent behavior, and export audit trails as CSV or JSON — all functioning seamlessly in both live-model and zero-key demo modes.

## Screens and flow

### Screen 1: Dashboard
- What the user sees: Four KPI stat cards (Total, Flagged, Approved, Avg Severity), provider health strip (LLM endpoint, Perplexity, Firebase), Violation Analysis chart, Active Agents status list, and a live Recent Activity feed driven by real interactions.
- What the user can do: Monitor system health and click into trends at a glance.
- Acceptance check: When a prompt is submitted in Live Monitor, Dashboard KPIs, chart counts, and Recent Activity update automatically without hardcoded rows.
- Source: scope.md > The core loop

### Screen 2: Live Monitor
- What the user sees: Prompt Tester with curated scenario pills (PII/GDPR, Security, EU AI Act, Misinformation, Clean), real-time status indicator, and a chronological stack of Interaction Cards showing input, output, LLM source badge, violations, agent action trace, and feedback buttons.
- What the user can do: Submit custom or sample prompts, approve/block interactions persistently, and submit positive/negative/flag feedback.
- Acceptance check: When a high-severity prompt is submitted, it is automatically flagged/blocked with violation cards and remediation steps; manual Approve/Block persists across 3-second refreshes.
- Source: scope.md > The core loop

### Screen 3: Audit Logs
- What the user sees: Tabbed table switching between Interactions and Agent Logs, search bar, status/severity filters, and CSV/JSON Export buttons.
- What the user can do: Filter records in real time and download filtered logs as CSV or JSON.
- Acceptance check: Clicking Export downloads a valid non-empty `.csv` or `.json` file matching the active tab.
- Source: scope.md > Done means

### Screen 4: Violations
- What the user sees: Severity breakdown cards (Total, Critical, High, Medium, Low), violation distribution chart, search + type/severity/framework filters, interactive violation list, detail modal with input/output context and remediation steps, and Export Report button.
- What the user can do: Filter violations, click any row to inspect full context in a modal, and export a report.
- Acceptance check: Clicking a violation opens the detail modal showing framework, confidence, severity (0–10), remediation checklist, and source input/output.
- Source: scope.md > Proof-of-concept boundary (in)

### Screen 5: Agents
- What the user sees: Dedicated card grid for all 5 agents (Policy Enforcer, Verifier, Audit Logger, Response, Feedback) showing enabled state, role, action count from live logs, and quick toggle.
- What the user can do: Inspect each agent's activity and toggle agents on/off with persistence.
- Acceptance check: Toggling an agent updates its status on both Agents and Settings pages and controls whether it executes on the next prompt.
- Source: scope.md > Done means

### Screen 6: Settings
- What the user sees: Provider connection status cards (LLM Endpoint, Perplexity, Firebase), per-agent toggle switches, severity block threshold slider (0–10), Save and Reset controls, and System Protection summary.
- What the user can do: Adjust threshold and agent states, save changes, or reset to defaults.
- Acceptance check: Raising/lowering the severity threshold changes whether borderline prompts are marked `pending` vs `blocked`.
- Source: scope.md > Proof-of-concept boundary (in)

## Visual style and feel
Clean, calm, slightly dark obsidian/slate aesthetic (`#090D16` canvas, `#0F1623` card surfaces, `#1E293B` subtle borders) with crisp light typography and restrained indigo (`#6366F1`), cyan (`#22D3EE`), emerald (`#10B981`), amber (`#F59E0B`), and rose (`#F43F5E`) status accents. Smooth Framer Motion transitions, clear visual hierarchy, high contrast. Avoid cluttered neon rainbows, heavy drop shadows, or harsh pure-black `#000000` blocks.

## Behavior, errors and edge cases
- Empty inputs, oversized prompts (> `VITE_MAX_PROMPT_LENGTH`), or XSS script tags are sanitized/rejected with clear toast feedback.
- Rate limit exhaustion shows exact seconds remaining before retry.
- Missing/invalid LLM, Perplexity, or Firebase keys trigger graceful fallback to mock/local mode with clear status banners rather than crashing.
- Empty tables/feeds display contextual EmptyState cards.

## Now
All 6 core screens, 5-agent governance engine, OpenAI-compatible web LLM client, optional Perplexity & Firebase integrations, persistent overrides, real CSV/JSON exports, and unit tests.

## Later
Server-side API proxy for production secret isolation, multi-user RBAC/auth, custom visual policy rule builder, automated compliance PDF reports, and webhook alerting.
