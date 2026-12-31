import type { Agent, AgentAction, LLMInteraction } from '../types';

export class AuditLoggerAgent implements Agent {
  name = 'AuditLoggerAgent';
  type = 'audit' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    const count = interaction.violations.length;
    return [
      {
        agentName: this.name,
        action: 'log',
        details:
          count > 0
            ? `Logged interaction ${interaction.id} with ${count} violation(s) [${interaction.status.toUpperCase()}]`
            : `Logged clean interaction ${interaction.id} with zero violations`,
        timestamp: new Date(),
      },
    ];
  }
}
