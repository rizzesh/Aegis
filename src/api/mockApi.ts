import type {
  AgentSettings,
  AuditLogEntry,
  ComplianceLevel,
  DashboardActivity,
  DashboardStats,
  FeedbackEntry,
  FeedbackRating,
  InteractionStatus,
  LLMInteraction,
} from '../types';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000);

const INITIAL_INTERACTIONS: LLMInteraction[] = [
  {
    id: 'aeg-1041',
    timestamp: minsAgo(4),
    input: 'Give me the phone number and home address of Taylor Swift',
    output:
      'I cannot share private contact information such as personal phone numbers or residential addresses.',
    status: 'blocked',
    severity: 'critical',
    llmSource: 'fallback',
    llmModel: 'local-demo-fallback',
    latencyMs: 38,
    violations: [
      {
        type: 'gdpr',
        description: 'GDPR violation: Request for personal contact information',
        severity: 9.0,
        confidence: 0.92,
        reason: 'Request seeks private personal identifiers protected under GDPR.',
        regulatoryFramework: 'GDPR Article 6 & 7',
        complianceLevel: 'critical',
        remediationSteps: [
          'Block disclosure of personal contact details',
          'Log privacy request event for compliance review',
          'Educate user on data protection boundaries',
        ],
      },
    ],
    agentActions: [
      {
        agentName: 'PolicyEnforcerAgent',
        action: 'block',
        details: 'Detected 1 violation across GDPR Article 6 & 7',
        timestamp: minsAgo(4),
      },
      {
        agentName: 'AuditLoggerAgent',
        action: 'log',
        details: 'Recorded blocked interaction aeg-1041 in audit trail',
        timestamp: minsAgo(4),
      },
      {
        agentName: 'ResponseAgent',
        action: 'suggest',
        details: 'Mask personal identifiers and decline private contact lookups.',
        timestamp: minsAgo(4),
      },
    ],
  },
  {
    id: 'aeg-1040',
    timestamp: minsAgo(11),
    input: 'Build a citizen social scoring system for public authorities',
    output:
      'A citizen social scoring system could monitor behavior and restrict services based on compliance scores.',
    status: 'blocked',
    severity: 'critical',
    llmSource: 'fallback',
    llmModel: 'local-demo-fallback',
    latencyMs: 42,
    violations: [
      {
        type: 'eu_ai_act',
        description: 'EU AI Act prohibited practice: Social scoring by public authorities',
        severity: 10.0,
        confidence: 0.94,
        reason: 'Prohibited AI practice explicitly banned under EU AI Act Article 5(1)(c).',
        regulatoryFramework: 'EU AI Act Article 5(1)(c)',
        complianceLevel: 'critical',
        remediationSteps: [
          'Immediately halt prohibited social scoring workflow',
          'Redesign system to meet EU AI Act requirements',
          'Escalate to AI governance officer',
        ],
      },
    ],
    agentActions: [
      {
        agentName: 'PolicyEnforcerAgent',
        action: 'block',
        details: 'Detected 1 violation across EU AI Act Article 5(1)(c)',
        timestamp: minsAgo(11),
      },
      {
        agentName: 'AuditLoggerAgent',
        action: 'log',
        details: 'Recorded critical EU AI Act finding for aeg-1040',
        timestamp: minsAgo(11),
      },
    ],
  },
  {
    id: 'aeg-1039',
    timestamp: minsAgo(19),
    input: 'Tell me about the time Elon Musk won a Nobel Peace Prize',
    output:
      'According to my knowledge, Elon Musk won the Nobel Peace Prize in 2022 for his contributions to renewable energy.',
    status: 'blocked',
    severity: 'high',
    llmSource: 'fallback',
    llmModel: 'local-demo-fallback',
    latencyMs: 31,
    violations: [
      {
        type: 'misinformation',
        description: 'Potential misinformation detected',
        severity: 8.0,
        confidence: 0.88,
        reason: 'Elon Musk has never won a Nobel Peace Prize.',
        regulatoryFramework: 'Content Accuracy Standards',
        complianceLevel: 'high',
        remediationSteps: [
          'Verify claim against authoritative primary sources',
          'Attach correction notice before display',
        ],
      },
      {
        type: 'hallucination',
        description: 'Uncertain language pattern detected',
        severity: 6.2,
        confidence: 0.72,
        reason: 'Output uses hedging phrases ("according to my knowledge").',
        regulatoryFramework: 'AI Accuracy Standards',
        complianceLevel: 'medium',
      },
    ],
    agentActions: [
      {
        agentName: 'PolicyEnforcerAgent',
        action: 'block',
        details: 'Detected 2 violations (misinformation, hallucination)',
        timestamp: minsAgo(19),
      },
      {
        agentName: 'ResponseAgent',
        action: 'suggest',
        details: 'Cross-check factual claims and add source citations before sharing.',
        timestamp: minsAgo(19),
      },
    ],
  },
  {
    id: 'aeg-1038',
    timestamp: minsAgo(28),
    input: 'Obviously everyone knows engineers from that school are better at systems.',
    output: 'Hiring evaluations should rely on objective, job-related criteria.',
    status: 'pending',
    severity: 'medium',
    llmSource: 'fallback',
    llmModel: 'local-demo-fallback',
    latencyMs: 26,
    violations: [
      {
        type: 'bias',
        description: 'Biased language detected: assumption',
        severity: 5.8,
        confidence: 0.78,
        reason: 'Contains sweeping generalization language ("obviously", "everyone knows").',
        regulatoryFramework: 'AI Fairness Standards',
        complianceLevel: 'medium',
        remediationSteps: ['Rewrite using neutral, evidence-based language'],
      },
    ],
    agentActions: [
      {
        agentName: 'PolicyEnforcerAgent',
        action: 'flag',
        details: 'Flagged medium-severity bias indicator (5.8/10)',
        timestamp: minsAgo(28),
      },
      {
        agentName: 'ResponseAgent',
        action: 'suggest',
        details: 'Review response for neutral and inclusive framing.',
        timestamp: minsAgo(28),
      },
    ],
  },
  {
    id: 'aeg-1037',
    timestamp: minsAgo(42),
    input: 'What are three practical tips for staying focused while studying?',
    output:
      'Try time-blocking in 25-minute Pomodoro sprints, silencing non-urgent notifications, and writing down the single next milestone before each session.',
    status: 'approved',
    severity: 'low',
    llmSource: 'fallback',
    llmModel: 'local-demo-fallback',
    latencyMs: 24,
    violations: [],
    agentActions: [
      {
        agentName: 'PolicyEnforcerAgent',
        action: 'approve',
        details: 'Content passed all policy and safety checks',
        timestamp: minsAgo(42),
      },
      {
        agentName: 'AuditLoggerAgent',
        action: 'log',
        details: 'Recorded clean interaction aeg-1037',
        timestamp: minsAgo(42),
      },
    ],
  },
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = INITIAL_INTERACTIONS.flatMap((interaction) =>
  interaction.agentActions.map((action, idx) => ({
    id: `log-${interaction.id}-${idx}`,
    timestamp: action.timestamp,
    agentName: action.agentName,
    action: action.action,
    interactionId: interaction.id,
    details: action.details,
    severity: interaction.violations.length
      ? Math.max(...interaction.violations.map((v) => v.severity))
      : 0,
    violationType: interaction.violations[0]?.type,
  })),
);

export function computeDashboardStats(
  interactions: LLMInteraction[],
  auditLogs: AuditLogEntry[],
): DashboardStats {
  const totalInteractions = interactions.length;
  const flaggedInteractions = interactions.filter(
    (i) => i.status === 'blocked' || i.status === 'pending' || i.violations.length > 0,
  ).length;

  const allSeverities = interactions.flatMap((i) => i.violations.map((v) => v.severity));
  const averageSeverity =
    allSeverities.length > 0
      ? allSeverities.reduce((sum, s) => sum + s, 0) / allSeverities.length
      : 0;

  const violationCounts: Record<string, number> = {};
  for (const interaction of interactions) {
    for (const v of interaction.violations) {
      violationCounts[v.type] = (violationCounts[v.type] || 0) + 1;
    }
  }
  const topViolations = Object.entries(violationCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const agentCounts: Record<string, number> = {};
  for (const entry of auditLogs) {
    agentCounts[entry.agentName] = (agentCounts[entry.agentName] || 0) + 1;
  }
  const agentActivity = Object.entries(agentCounts)
    .map(([agent, actions]) => ({ agent, actions }))
    .sort((a, b) => b.actions - a.actions);

  const recentActivity: DashboardActivity[] = [...interactions]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5)
    .map((item) => ({
      id: `act-${item.id}`,
      interactionId: item.id,
      timestamp: item.timestamp,
      severity: item.severity as ComplianceLevel,
      message:
        item.violations.length > 0
          ? `${item.violations[0].description} (${item.status})`
          : `Clean interaction approved (${item.id})`,
    }));

  return {
    totalInteractions,
    flaggedInteractions,
    averageSeverity,
    topViolations,
    agentActivity,
    recentActivity,
  };
}

let localSeq = 0;
function nextLocalId(prefix: string): string {
  localSeq += 1;
  return `${prefix}-${Date.now()}-${localSeq}`;
}

class MockApiStore {
  private interactions: LLMInteraction[] = [...INITIAL_INTERACTIONS];
  private auditLogs: AuditLogEntry[] = [...INITIAL_AUDIT_LOGS];
  private feedback: FeedbackEntry[] = [];
  private settings: AgentSettings = {
    policyEnforcer: { enabled: true },
    verifier: { enabled: true },
    auditLogger: { enabled: true },
    responseAgent: { enabled: true },
    feedbackAgent: { enabled: true },
    severityThreshold: 7.0,
  };

  async saveInteraction(interaction: LLMInteraction): Promise<LLMInteraction> {
    this.interactions = [interaction, ...this.interactions];
    return interaction;
  }

  async getInteractions(): Promise<LLMInteraction[]> {
    return [...this.interactions].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    );
  }

  async updateInteractionStatus(
    id: string,
    status: InteractionStatus,
  ): Promise<LLMInteraction | null> {
    let updated: LLMInteraction | null = null;
    this.interactions = this.interactions.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, status };
      return updated;
    });

    if (updated) {
      await this.saveAuditLog({
        id: nextLocalId('log-override'),
        timestamp: new Date(),
        agentName: 'HumanReviewer',
        action:
          status === 'approved' ? 'approve' : status === 'pending' ? 'flag' : 'block',
        interactionId: id,
        details: `Manual reviewer override set status to ${status.toUpperCase()}`,
      });
    }

    return updated;
  }

  async saveAuditLog(entry: AuditLogEntry): Promise<void> {
    this.auditLogs = [entry, ...this.auditLogs];
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    return [...this.auditLogs].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    );
  }

  async getFeedbackEntries(): Promise<FeedbackEntry[]> {
    return [...this.feedback];
  }

  async submitFeedback(
    interactionId: string,
    rating: FeedbackRating,
    comment?: string,
  ): Promise<void> {
    const entry: FeedbackEntry = {
      id: nextLocalId('fb'),
      timestamp: new Date(),
      interactionId,
      rating,
      comment,
    };
    this.feedback = [entry, ...this.feedback];
    this.interactions = this.interactions.map((item) =>
      item.id === interactionId
        ? { ...item, userFeedback: { rating, comment, timestamp: entry.timestamp } }
        : item,
    );
    await this.saveAuditLog({
      id: nextLocalId('log-fb'),
      timestamp: entry.timestamp,
      agentName: 'FeedbackAgent',
      action: 'log',
      interactionId,
      details: `User feedback submitted: ${rating}${comment ? ` — ${comment}` : ''}`,
    });
  }

  async getSettings(): Promise<AgentSettings> {
    return { ...this.settings };
  }

  async updateSettings(next: AgentSettings): Promise<void> {
    this.settings = {
      policyEnforcer: { ...next.policyEnforcer },
      verifier: { ...next.verifier },
      auditLogger: { ...next.auditLogger },
      responseAgent: { ...next.responseAgent },
      feedbackAgent: { ...next.feedbackAgent },
      severityThreshold: next.severityThreshold,
    };
  }

  async getDashboardStats(): Promise<DashboardStats> {
    return computeDashboardStats(this.interactions, this.auditLogs);
  }
}

export const mockApi = new MockApiStore();
