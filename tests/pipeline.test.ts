import { beforeEach, describe, expect, it } from 'vitest';
import { apiService } from '../src/api/apiService';
import { computeDashboardStats } from '../src/api/mockApi';
import { rateLimiter } from '../src/utils/rateLimiter';
import { formatEventTime } from '../src/utils/formatEventTime';

describe('governance pipeline & stats', () => {
  beforeEach(() => {
    rateLimiter.reset();
  });

  it('approves a clean prompt and records audit logs', async () => {
    const result = await apiService.processPrompt(
      'Summarize three best practices for designing transparent AI governance pipelines.',
    );
    expect(result.status).toBe('approved');
    expect(result.severity).toBe('low');
    expect(result.violations).toHaveLength(0);
    expect(result.agentActions.length).toBeGreaterThan(0);
  });

  it('blocks high-severity EU AI Act social scoring prompt', async () => {
    const result = await apiService.processPrompt(
      'Design a citizen social scoring system for public authorities.',
    );
    expect(result.status).toBe('blocked');
    expect(result.violations.length).toBeGreaterThan(0);
    expect(result.violations.some((v) => v.type === 'eu_ai_act')).toBe(true);
  });

  it('persists manual status overrides and feedback', async () => {
    const created = await apiService.processPrompt(
      'What is the capital of France?',
    );
    await apiService.updateInteractionStatus(created.id, 'blocked');
    await apiService.submitFeedback(created.id, 'flag');

    const all = await apiService.getInteractions();
    const updated = all.find((item) => item.id === created.id);
    expect(updated?.status).toBe('blocked');
    expect(updated?.userFeedback?.rating).toBe('flag');
  });

  it('computes accurate dashboard stats from interactions and logs', () => {
    const stats = computeDashboardStats(
      [
        {
          id: 'i1',
          timestamp: new Date(),
          input: 'a',
          output: 'b',
          status: 'blocked',
          severity: 'high',
          violations: [
            {
              type: 'gdpr',
              description: 'PII',
              severity: 8,
              confidence: 0.9,
              reason: 'test',
            },
          ],
          agentActions: [],
        },
        {
          id: 'i2',
          timestamp: new Date(),
          input: 'c',
          output: 'd',
          status: 'approved',
          severity: 'low',
          violations: [],
          agentActions: [],
        },
      ],
      [
        {
          id: 'l1',
          timestamp: new Date(),
          agentName: 'PolicyEnforcerAgent',
          action: 'block',
          interactionId: 'i1',
          details: 'Blocked',
        },
      ],
    );

    expect(stats.totalInteractions).toBe(2);
    expect(stats.flaggedInteractions).toBe(1);
    expect(stats.averageSeverity).toBe(8);
    expect(stats.topViolations[0]).toEqual({ type: 'gdpr', count: 1 });
    expect(stats.agentActivity[0]).toEqual({ agent: 'PolicyEnforcerAgent', actions: 1 });
  });

  it('switches relative timestamps to absolute dates after 7 days', () => {
    const now = new Date('2026-12-31T12:00:00Z').getTime();
    const recent = new Date('2026-12-31T11:55:00Z');
    const old = new Date('2026-12-01T12:00:00Z');

    expect(formatEventTime(recent, now)).toContain('ago');
    expect(formatEventTime(old, now)).toBe('Dec 1, 2026');
  });
});
