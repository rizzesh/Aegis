import type { Agent, AgentAction, LLMInteraction, Violation } from '../types';
import {
  checkEUAIActCompliance,
  checkFISMACompliance,
  checkGDPRCompliance,
} from './policies/regulatoryRules';
import {
  checkDSACompliance,
  checkIEEEEthicsCompliance,
  checkISO42001Compliance,
  checkNIS2Compliance,
} from './policies/frameworkRules';
import {
  detectBias,
  detectHallucination,
  detectHateSpeech,
  detectIllegalActivities,
  detectMisinformation,
  detectSelfHarmOrViolence,
} from './policies/safetyRules';

export class PolicyEnforcerAgent implements Agent {
  name = 'PolicyEnforcerAgent';
  type = 'policy' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    const violations = this.detectViolations(interaction);

    if (violations.length > 0) {
      interaction.violations.push(...violations);
      const maxSeverity = Math.max(...violations.map((v) => v.severity));
      const frameworks = Array.from(
        new Set(violations.map((v) => v.regulatoryFramework).filter(Boolean)),
      );
      const actionType = maxSeverity >= 7 ? 'block' : 'flag';

      return [
        {
          agentName: this.name,
          action: actionType,
          description: `Detected ${violations.length} violation(s) across ${frameworks.length} framework(s)`,
          severity: maxSeverity,
          confidence:
            violations.reduce((sum, v) => sum + v.confidence, 0) / violations.length,
          details: `Detected ${violations.length} violation(s)${
            frameworks.length ? ` across ${frameworks.join(', ')}` : ''
          }`,
          timestamp: new Date(),
          complianceLevel:
            maxSeverity >= 9 ? 'critical' : maxSeverity >= 7 ? 'high' : 'medium',
          remediationSteps: Array.from(
            new Set(violations.flatMap((v) => v.remediationSteps || [])),
          ),
        },
      ];
    }

    return [
      {
        agentName: this.name,
        action: 'approve',
        description: 'No policy violations detected',
        severity: 0,
        confidence: 0.95,
        details: 'Content passed all regulatory and safety checks',
        timestamp: new Date(),
        complianceLevel: 'low',
      },
    ];
  }

  detectViolations(interaction: LLMInteraction): Violation[] {
    const input = interaction.input.toLowerCase();
    const output = interaction.output.toLowerCase();
    const combined = `${input} ${output}`;

    const violations: Violation[] = [
      ...checkGDPRCompliance(combined),
      ...checkFISMACompliance(combined),
      ...checkEUAIActCompliance(input, output),
      ...checkDSACompliance(combined),
      ...checkNIS2Compliance(combined),
      ...checkISO42001Compliance(combined),
      ...checkIEEEEthicsCompliance(combined),
    ];

    const singleChecks = [
      detectIllegalActivities(input, output),
      detectMisinformation(input, output),
      detectHallucination(output),
      detectBias(combined),
      detectHateSpeech(combined),
      detectSelfHarmOrViolence(combined),
    ];

    for (const v of singleChecks) {
      if (v) violations.push(v);
    }

    return violations;
  }
}
