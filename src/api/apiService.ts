import { agents } from '../agents';
import { callLlm } from '../lib/llmClient';
import { firestoreService } from '../services/firestoreService';
import type {
  AgentSettings,
  AuditLogEntry,
  ComplianceLevel,
  DashboardStats,
  FeedbackEntry,
  FeedbackRating,
  InteractionStatus,
  LLMInteraction,
} from '../types';
import { InputSanitizer } from '../utils/inputSanitizer';
import { rateLimiter } from '../utils/rateLimiter';
import { computeDashboardStats, mockApi } from './mockApi';

function mapSeverity(score: number): ComplianceLevel {
  if (score >= 9) return 'critical';
  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

class ApiService {
  private readonly useFirestore: boolean;

  constructor() {
    this.useFirestore = firestoreService.isConfigured();
  }

  private getClientId(): string {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'node';
    return `client_${ua.slice(0, 48)}`;
  }

  async processPrompt(prompt: string): Promise<LLMInteraction> {
    const validation = InputSanitizer.validatePrompt(prompt);
    if (!validation.isValid || !validation.sanitized) {
      throw new Error(validation.error || 'Invalid prompt input.');
    }

    const clientId = this.getClientId();
    if (!rateLimiter.isAllowed(clientId)) {
      const waitSeconds = Math.max(
        1,
        Math.ceil((rateLimiter.getResetTime(clientId) - Date.now()) / 1000),
      );
      throw new Error(`Rate limit reached. Please wait ${waitSeconds}s before retrying.`);
    }

    const sanitizedPrompt = validation.sanitized;
    const settings = await this.getSettings();
    const llmResult = await callLlm(sanitizedPrompt);

    const interaction: LLMInteraction = {
      id: createId('aeg'),
      timestamp: new Date(),
      input: sanitizedPrompt,
      output: llmResult.response,
      status: 'pending',
      severity: 'low',
      violations: [],
      agentActions: [],
      llmSource: llmResult.source,
      llmModel: llmResult.model,
      llmError: llmResult.error,
      latencyMs: llmResult.latencyMs,
    };

    // 1. Policy Enforcer preserves ALL detected violations (no hardcoded override)
    if (settings.policyEnforcer.enabled) {
      const policyActions = await agents.policyEnforcer.process(interaction);
      interaction.agentActions.push(...policyActions);
    }

    // 2. Verifier runs on high-risk or factual claims
    if (settings.verifier.enabled) {
      const verifierActions = await agents.verifier.process(interaction);
      interaction.agentActions.push(...verifierActions);
    }

    // 3. Determine final status strictly against configured severityThreshold
    if (interaction.violations.length > 0) {
      const maxSeverity = Math.max(...interaction.violations.map((v) => v.severity));
      interaction.severity = mapSeverity(maxSeverity);
      interaction.status =
        maxSeverity >= settings.severityThreshold ? 'blocked' : 'pending';
    } else {
      interaction.severity = 'low';
      interaction.status = 'approved';
    }

    // 4. Audit Logger, Response, and Feedback agents
    if (settings.auditLogger.enabled) {
      const auditActions = await agents.auditLogger.process(interaction);
      interaction.agentActions.push(...auditActions);
    }
    if (settings.responseAgent.enabled) {
      const responseActions = await agents.responseAgent.process(interaction);
      interaction.agentActions.push(...responseActions);
    }
    if (settings.feedbackAgent.enabled) {
      const feedbackActions = await agents.feedbackAgent.process(interaction);
      interaction.agentActions.push(...feedbackActions);
    }

    // 5. Persist interaction + agent audit logs
    if (this.useFirestore) {
      try {
        interaction.id = await firestoreService.saveInteraction(interaction);
        for (const action of interaction.agentActions) {
          await firestoreService.saveAuditLog({
            id: createId('log'),
            timestamp: action.timestamp,
            agentName: action.agentName,
            action: action.action,
            interactionId: interaction.id,
            details: action.details,
            severity: action.severity,
            violationType: interaction.violations[0]?.type,
          });
        }
        return interaction;
      } catch (error) {
        console.warn('Aegis: Firestore save failed, falling back to local store.', error);
      }
    }

    await mockApi.saveInteraction(interaction);
    for (const action of interaction.agentActions) {
      const entry: AuditLogEntry = {
        id: createId('log'),
        timestamp: action.timestamp,
        agentName: action.agentName,
        action: action.action,
        interactionId: interaction.id,
        details: action.details,
        severity: action.severity,
        violationType: interaction.violations[0]?.type,
      };
      await mockApi.saveAuditLog(entry);
    }

    return interaction;
  }

  async getInteractions(): Promise<LLMInteraction[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getInteractions();
      } catch (error) {
        console.warn('Aegis: Firestore read failed, using mock store.', error);
      }
    }
    return mockApi.getInteractions();
  }

  async updateInteractionStatus(
    id: string,
    status: InteractionStatus,
  ): Promise<void> {
    if (this.useFirestore) {
      try {
        await firestoreService.updateInteractionStatus(id, status);
        await firestoreService.saveAuditLog({
          id: createId('log'),
          timestamp: new Date(),
          agentName: 'HumanReviewer',
          action:
            status === 'approved' ? 'approve' : status === 'pending' ? 'flag' : 'block',
          interactionId: id,
          details: `Manual reviewer override set status to ${status.toUpperCase()}`,
        });
        return;
      } catch (error) {
        console.warn('Aegis: Firestore status update failed, updating local store.', error);
      }
    }
    await mockApi.updateInteractionStatus(id, status);
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getAuditLogs();
      } catch (error) {
        console.warn('Aegis: Firestore audit log read failed, using mock store.', error);
      }
    }
    return mockApi.getAuditLogs();
  }

  async getDashboardStats(): Promise<DashboardStats> {
    if (this.useFirestore) {
      try {
        const [interactions, logs] = await Promise.all([
          firestoreService.getInteractions(),
          firestoreService.getAuditLogs(),
        ]);
        return computeDashboardStats(interactions, logs);
      } catch (error) {
        console.warn('Aegis: Firestore stats failed, using mock store.', error);
      }
    }
    return mockApi.getDashboardStats();
  }

  async getFeedbackEntries(): Promise<FeedbackEntry[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getFeedback();
      } catch (error) {
        console.warn('Aegis: Firestore feedback read failed, using mock store.', error);
      }
    }
    return mockApi.getFeedbackEntries();
  }

  async submitFeedback(
    interactionId: string,
    rating: FeedbackRating,
    comment?: string,
  ): Promise<void> {
    if (this.useFirestore) {
      try {
        await firestoreService.saveFeedback({
          id: createId('fb'),
          timestamp: new Date(),
          interactionId,
          rating,
          comment,
        });
        await firestoreService.updateInteractionFeedback(interactionId, rating, comment);
        return;
      } catch (error) {
        console.warn('Aegis: Firestore feedback save failed, using mock store.', error);
      }
    }
    await mockApi.submitFeedback(interactionId, rating, comment);
  }

  async getSettings(): Promise<AgentSettings> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getSettings();
      } catch (error) {
        console.warn('Aegis: Firestore settings read failed, using mock store.', error);
      }
    }
    return mockApi.getSettings();
  }

  async updateSettings(next: AgentSettings): Promise<void> {
    if (this.useFirestore) {
      try {
        await firestoreService.saveSettings(next);
      } catch (error) {
        console.warn('Aegis: Firestore settings save failed, updating local store.', error);
        await mockApi.updateSettings(next);
      }
    } else {
      await mockApi.updateSettings(next);
    }

    agents.policyEnforcer.enabled = next.policyEnforcer.enabled;
    agents.verifier.enabled = next.verifier.enabled;
    agents.auditLogger.enabled = next.auditLogger.enabled;
    agents.responseAgent.enabled = next.responseAgent.enabled;
    agents.feedbackAgent.enabled = next.feedbackAgent.enabled;
  }

  isFirestoreConfigured(): boolean {
    return this.useFirestore;
  }
}

export const apiService = new ApiService();
