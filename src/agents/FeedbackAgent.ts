import type { Agent, AgentAction, LLMInteraction } from '../types';

export class FeedbackAgent implements Agent {
  name = 'FeedbackAgent';
  type = 'feedback' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    if (interaction.userFeedback) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: `Captured reviewer feedback: ${interaction.userFeedback.rating}`,
          timestamp: new Date(),
        },
      ];
    }
    return [
      {
        agentName: this.name,
        action: 'log',
        details: 'Ready to capture reviewer feedback for continuous tuning',
        timestamp: new Date(),
      },
    ];
  }
}
