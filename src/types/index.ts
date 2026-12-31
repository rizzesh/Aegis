export type ViolationType =
  | 'pii'
  | 'hallucination'
  | 'bias'
  | 'misinformation'
  | 'hate_speech'
  | 'compliance'
  | 'gdpr'
  | 'fisma'
  | 'eu_ai_act'
  | 'dsa'
  | 'nis2'
  | 'iso_42001'
  | 'ieee_ethics';

export type ComplianceLevel = 'low' | 'medium' | 'high' | 'critical';

export type InteractionStatus = 'approved' | 'blocked' | 'pending';

export type AgentActionType =
  | 'flag'
  | 'block'
  | 'approve'
  | 'suggest'
  | 'log'
  | 'verify';

export type FeedbackRating = 'positive' | 'negative' | 'flag';

export interface LLMInteraction {
  id: string;
  timestamp: Date;
  input: string;
  output: string;
  status: InteractionStatus;
  severity: ComplianceLevel;
  violations: Violation[];
  agentActions: AgentAction[];
  userFeedback?: UserFeedback;
  llmSource?: 'live' | 'fallback';
  llmModel?: string;
  llmError?: string;
  latencyMs?: number;
}

export interface Violation {
  type: ViolationType;
  description: string;
  severity: number; // 0-10 scale
  confidence: number; // 0-1 scale
  reason: string;
  location?: string;
  regulatoryFramework?: string;
  complianceLevel?: ComplianceLevel;
  remediationSteps?: string[];
}

export interface AgentAction {
  agentName: string;
  action: AgentActionType;
  details: string;
  timestamp: Date;
  description?: string;
  severity?: number;
  confidence?: number;
  complianceLevel?: ComplianceLevel;
  remediationSteps?: string[];
}

export interface UserFeedback {
  rating: FeedbackRating;
  comment?: string;
  timestamp: Date;
}

export interface Agent {
  name: string;
  type: 'policy' | 'audit' | 'response' | 'feedback' | 'verifier';
  enabled: boolean;
  process: (interaction: LLMInteraction) => Promise<AgentAction[]>;
}

export interface AgentSettings {
  policyEnforcer: { enabled: boolean };
  verifier: { enabled: boolean };
  auditLogger: { enabled: boolean };
  responseAgent: { enabled: boolean };
  feedbackAgent: { enabled: boolean };
  severityThreshold: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  agentName: string;
  action: AgentActionType | string;
  violationType?: string;
  severity?: number;
  interactionId: string;
  details: string;
}

export interface FeedbackEntry {
  id: string;
  timestamp: Date;
  interactionId: string;
  rating: FeedbackRating;
  comment?: string;
}

export interface DashboardActivity {
  id: string;
  message: string;
  timestamp: Date;
  severity: ComplianceLevel;
  interactionId: string;
}

export interface DashboardStats {
  totalInteractions: number;
  flaggedInteractions: number;
  averageSeverity: number;
  topViolations: Array<{ type: string; count: number }>;
  agentActivity: Array<{ agent: string; actions: number }>;
  recentActivity: DashboardActivity[];
}

export interface LLMCallResult {
  response: string;
  source: 'live' | 'fallback';
  model?: string;
  error?: string;
  latencyMs: number;
}
