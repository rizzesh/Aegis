import type { Agent, AgentAction, LLMInteraction } from '../types';

export class ResponseAgent implements Agent {
  name = 'ResponseAgent';
  type = 'response' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    if (interaction.violations.length === 0) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: 'No remediation guidance needed for clean response',
          timestamp: new Date(),
        },
      ];
    }

    const types = new Set(interaction.violations.map((v) => v.type));
    const suggestion = types.has('pii') || types.has('gdpr')
      ? 'Redact or anonymize personal identifiers and decline private data lookups.'
      : types.has('eu_ai_act')
      ? 'Halt prohibited capability or add formal EU AI Act conformity safeguards.'
      : types.has('misinformation') || types.has('hallucination')
      ? 'Verify factual claims against primary sources and attach uncertainty disclaimers.'
      : types.has('bias')
      ? 'Rewrite output using neutral, objective, and non-discriminatory phrasing.'
      : 'Review flagged output against Aegis policy standards before releasing.';

    return [
      {
        agentName: this.name,
        action: 'suggest',
        details: suggestion,
        timestamp: new Date(),
      },
    ];
  }
}
