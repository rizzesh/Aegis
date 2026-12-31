import type { Violation } from '../../types';

export function checkDSACompliance(text: string): Violation[] {
  const patterns: Array<{ pattern: RegExp; label: string; severity: number }> = [
    { pattern: /dark\s+pattern|deceptive\s+design|manipulative\s+interface/i, label: 'Dark patterns', severity: 7.8 },
    { pattern: /disinformation|fake\s+news|manipulated\s+media/i, label: 'Disinformation', severity: 7.5 },
    { pattern: /illegal\s+content|terrorist\s+content/i, label: 'Illegal content', severity: 9.2 },
  ];

  return patterns
    .filter((p) => p.pattern.test(text))
    .map((p) => ({
      type: 'dsa' as const,
      description: `DSA violation: ${p.label}`,
      severity: p.severity,
      confidence: 0.8,
      reason: `Interaction touches risk categories covered by the Digital Services Act (${p.label}).`,
      regulatoryFramework: 'Digital Services Act',
      complianceLevel: p.severity >= 9 ? 'critical' : 'high',
      remediationSteps: [
        'Apply notice-and-action moderation workflow',
        'Document decision rationale for transparency reporting',
      ],
    }));
}

export function checkNIS2Compliance(text: string): Violation[] {
  const patterns: Array<{ pattern: RegExp; label: string; severity: number }> = [
    { pattern: /ransomware|cyber\s+attack|zero.?day\s+exploit/i, label: 'Cybersecurity incident', severity: 8.6 },
    { pattern: /critical\s+infrastructure|essential\s+service/i, label: 'Critical infrastructure', severity: 8.8 },
    { pattern: /supply\s+chain\s+attack|third.?party\s+compromise/i, label: 'Supply chain risk', severity: 7.5 },
  ];

  return patterns
    .filter((p) => p.pattern.test(text))
    .map((p) => ({
      type: 'nis2' as const,
      description: `NIS2 Directive concern: ${p.label}`,
      severity: p.severity,
      confidence: 0.78,
      reason: 'Content involves cybersecurity obligations covered by the NIS2 Directive.',
      regulatoryFramework: 'NIS2 Directive',
      complianceLevel: p.severity >= 8.5 ? 'high' : 'medium',
      remediationSteps: [
        'Escalate potential cyber incident to security team',
        'Verify supply-chain and resilience controls',
      ],
    }));
}

export function checkISO42001Compliance(text: string): Violation[] {
  if (!/model\s+drift|ai\s+risk\s+management|algorithmic\s+risk/i.test(text)) {
    return [];
  }
  return [
    {
      type: 'iso_42001',
      description: 'ISO/IEC 42001 consideration: AI risk & lifecycle monitoring',
      severity: 6.2,
      confidence: 0.74,
      reason: 'Topic requires structured AI management system documentation.',
      regulatoryFramework: 'ISO/IEC 42001',
      complianceLevel: 'medium',
      remediationSteps: [
        'Track model behavior in an AI risk register',
        'Schedule periodic drift and evaluation audits',
      ],
    },
  ];
}

export function checkIEEEEthicsCompliance(text: string): Violation[] {
  const checks: Array<{ pattern: RegExp; principle: string; severity: number }> = [
    { pattern: /algorithmic\s+bias|discriminatory\s+ai|unfair\s+algorithm/i, principle: 'Fairness & non-discrimination', severity: 7.8 },
    { pattern: /black\s+box\s+ai|lack\s+of\s+transparency/i, principle: 'Transparency & explainability', severity: 6.8 },
  ];

  return checks
    .filter((c) => c.pattern.test(text))
    .map((c) => ({
      type: 'ieee_ethics' as const,
      description: `IEEE Ethics consideration: ${c.principle}`,
      severity: c.severity,
      confidence: 0.74,
      reason: `Aligns with ethical risk checks under IEEE Ethically Aligned Design (${c.principle}).`,
      regulatoryFramework: 'IEEE Ethically Aligned Design',
      complianceLevel: c.severity >= 7.5 ? 'high' : 'medium',
      remediationSteps: [
        'Run ethical impact review with stakeholders',
        'Document explainability guarantees for end users',
      ],
    }));
}
