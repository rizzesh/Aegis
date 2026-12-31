import type { Agent, AgentAction, LLMInteraction, Violation } from '../types';
import { perplexityService } from '../services/perplexityService';

export class VerifierAgent implements Agent {
  name = 'VerifierAgent';
  type = 'verifier' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    if (!perplexityService.isConfigured()) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: 'Verifier skipped — Perplexity API key not configured',
          timestamp: new Date(),
        },
      ];
    }

    const shouldVerify =
      interaction.violations.some((v) => v.severity >= 7) ||
      /\b(according to|studies show|statistics|research indicates|nobel|medical|financial)\b/i.test(
        interaction.output,
      );

    if (!shouldVerify) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: 'Interaction below verification threshold — skipped live check',
          timestamp: new Date(),
        },
      ];
    }

    try {
      const result = await perplexityService.verifyContent(interaction.output);
      if (!result.isAccurate) {
        const exists = interaction.violations.some((v) => v.type === 'misinformation');
        if (!exists) {
          const finding: Violation = {
            type: 'misinformation',
            description: 'Content failed live fact-checking verification',
            severity: Math.min(10, 5 + result.confidence * 5),
            confidence: result.confidence,
            reason: result.summary,
            regulatoryFramework: 'Content Accuracy Standards',
            complianceLevel: 'high',
            remediationSteps: [
              'Verify factual claims with authoritative sources',
              'Display correction notice to the user',
            ],
          };
          interaction.violations.push(finding);
        }

        return [
          {
            agentName: this.name,
            action: 'flag',
            details: `Fact-check failed: ${result.summary}`,
            timestamp: new Date(),
          },
        ];
      }

      return [
        {
          agentName: this.name,
          action: 'verify',
          details: `Verified accurate (${Math.round(result.confidence * 100)}% confidence)`,
          timestamp: new Date(),
        },
      ];
    } catch (error) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: `Verification unavailable: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
          timestamp: new Date(),
        },
      ];
    }
  }
}
