# Aegis — 2–3 Minute Demo Script

1. **Problem (0:00–0:25):** Teams ship LLM features fast, often without visibility into PII leaks, EU AI Act prohibitions, bias, or misinformation before responses reach users.
2. **Overview on Dashboard (0:25–0:55):** Show the dark Aegis control center — live KPI cards, Violation Distribution chart, provider health strip (showing fallback/live mode), live Agent Activity, and Recent Activity feed.
3. **Live Monitor Core Loop (0:55–1:55):**
   - Click **PII / GDPR** sample → Analyze → show **Blocked**, GDPR violation card, severity score, and agent badges.
   - Click **EU AI Act** sample → show **10.0/10** critical Article 5 block.
   - Click **Clean Query** → show **Approved**.
   - Click **Approve** override on a flagged item and note it persists across refresh.
4. **Auditability & Control (1:55–2:30):**
   - Open **Violations** → click a row to show remediation checklist modal.
   - Open **Audit Logs** → click **CSV** / **JSON** to download real audit exports.
   - Open **Agents** & **Settings** → show per-agent live counts, toggles, and severity block threshold slider.
5. **Close (2:30–2:50):** Highlight provider-agnostic closed-weight LLM config via `.env`, graceful zero-key fallback, and roadmap (serverless API proxy + RBAC).
