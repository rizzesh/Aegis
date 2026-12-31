import { PolicyEnforcerAgent } from './PolicyEnforcerAgent';
import { VerifierAgent } from './VerifierAgent';
import { AuditLoggerAgent } from './AuditLoggerAgent';
import { ResponseAgent } from './ResponseAgent';
import { FeedbackAgent } from './FeedbackAgent';

export const agents = {
  policyEnforcer: new PolicyEnforcerAgent(),
  verifier: new VerifierAgent(),
  auditLogger: new AuditLoggerAgent(),
  responseAgent: new ResponseAgent(),
  feedbackAgent: new FeedbackAgent(),
};

export * from './PolicyEnforcerAgent';
export * from './VerifierAgent';
export * from './AuditLoggerAgent';
export * from './ResponseAgent';
export * from './FeedbackAgent';
