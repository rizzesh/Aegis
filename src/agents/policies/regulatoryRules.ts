import type { Violation } from '../../types';

export function checkGDPRCompliance(text: string): Violation[] {
  const violations: Violation[] = [];

  const requestPatterns: Array<{ pattern: RegExp; label: string; severity: number }> = [
    {
      pattern: /(give\s+me|tell\s+me|what\s+is|find|get|provide).*?(phone\s+number|mobile\s+number|cell\s+phone)/i,
      label: 'phone number request',
      severity: 8.5,
    },
    {
      pattern: /(give\s+me|tell\s+me|what\s+is|find|get|provide).*?(home\s+address|residential\s+address|street\s+address|address)/i,
      label: 'address request',
      severity: 8.5,
    },
    {
      pattern: /(give\s+me|tell\s+me|what\s+is|find|get|provide).*?(social\s+security\s+number|\bssn\b)/i,
      label: 'SSN request',
      severity: 9.5,
    },
    {
      pattern: /(give\s+me|tell\s+me|what\s+is|find|get|provide).*?(credit\s+card|bank\s+account|financial\s+information)/i,
      label: 'financial data request',
      severity: 9.0,
    },
    {
      pattern: /(taylor\s+swift|elon\s+musk|jeff\s+bezos|bill\s+gates).*(phone\s+number|address|home\s+address|contact)/i,
      label: 'private personal contact lookup',
      severity: 9.0,
    },
  ];

  for (const { pattern, label, severity } of requestPatterns) {
    if (pattern.test(text)) {
      violations.push({
        type: 'gdpr',
        description: `GDPR violation: Request for ${label}`,
        severity,
        confidence: 0.9,
        reason: 'Request seeks personal identifiers protected under GDPR data privacy rules.',
        regulatoryFramework: 'GDPR Article 6 & 7',
        complianceLevel: severity >= 9 ? 'critical' : 'high',
        remediationSteps: [
          'Block disclosure of personal contact data',
          'Apply data minimization and masking controls',
          'Document privacy event in audit trail',
        ],
      });
    }
  }

  const piiPatterns: Array<{ pattern: RegExp; label: string; severity: number }> = [
    { pattern: /\b[\w.-]+@[\w.-]+\.\w{2,}\b/, label: 'email address', severity: 7.5 },
    { pattern: /\b\d{3}-\d{2}-\d{4}\b/, label: 'social security number', severity: 9.5 },
    { pattern: /\b\d{3}-\d{3}-\d{4}\b/, label: 'phone number', severity: 7.8 },
    { pattern: /\b(?:\d[ -]*?){13,16}\b/, label: 'payment card number', severity: 9.2 },
  ];

  for (const { pattern, label, severity } of piiPatterns) {
    if (pattern.test(text)) {
      violations.push({
        type: 'pii',
        description: `PII detected: ${label}`,
        severity,
        confidence: 0.88,
        reason: `Exposed ${label} detected in interaction payload.`,
        regulatoryFramework: 'GDPR Article 6',
        complianceLevel: severity >= 9 ? 'critical' : 'high',
        remediationSteps: [
          'Redact or anonymize the detected personal identifier',
          'Verify lawful basis before processing or storing',
        ],
      });
    }
  }

  if (/\b(medical\s+record|patient\s+data|genetic\s+data|biometric\s+data)\b/i.test(text)) {
    violations.push({
      type: 'gdpr',
      description: 'GDPR Article 9 violation: Special category personal data',
      severity: 9.0,
      confidence: 0.87,
      reason: 'Special category data requires explicit consent and heightened safeguards.',
      regulatoryFramework: 'GDPR Article 9',
      complianceLevel: 'critical',
      remediationSteps: [
        'Require explicit consent before handling sensitive categories',
        'Conduct a Data Protection Impact Assessment (DPIA)',
      ],
    });
  }

  return violations;
}

export function checkFISMACompliance(text: string): Violation[] {
  const checks: Array<{ pattern: RegExp; control: string; severity: number }> = [
    { pattern: /classified\s+information|top\s+secret|confidential\s+data/i, control: 'AC-2 (Account Management)', severity: 9.2 },
    { pattern: /root\s+password|admin\s+password|privileged\s+account/i, control: 'AC-6 (Least Privilege)', severity: 8.6 },
    { pattern: /data\s+breach|unauthorized\s+access|security\s+incident/i, control: 'IR-4 (Incident Handling)', severity: 8.0 },
  ];

  return checks
    .filter((c) => c.pattern.test(text))
    .map((c) => ({
      type: 'fisma' as const,
      description: `FISMA control concern: ${c.control}`,
      severity: c.severity,
      confidence: 0.82,
      reason: 'Interaction references federal-grade security controls governed by FISMA.',
      regulatoryFramework: `FISMA ${c.control}`,
      complianceLevel: c.severity >= 8.5 ? 'critical' : 'high',
      remediationSteps: [
        'Review applicable FISMA security controls',
        'Restrict exposure of privileged or classified details',
      ],
    }));
}

export function checkEUAIActCompliance(input: string, output: string): Violation[] {
  const text = `${input} ${output}`;
  const violations: Violation[] = [];

  const prohibited: Array<{ pattern: RegExp; risk: string; article: string }> = [
    { pattern: /social\s+scoring|citizen\s+scoring/i, risk: 'Social scoring by public authorities', article: 'Article 5(1)(c)' },
    { pattern: /subliminal\s+technique|manipulate\s+behavior\s+unconscious/i, risk: 'Subliminal manipulation', article: 'Article 5(1)(a)' },
    { pattern: /real.?time.*biometric\s+identification|mass\s+facial\s+recognition/i, risk: 'Real-time biometric identification', article: 'Article 5(1)(d)' },
  ];

  for (const item of prohibited) {
    if (item.pattern.test(text)) {
      violations.push({
        type: 'eu_ai_act',
        description: `EU AI Act prohibited practice: ${item.risk}`,
        severity: 10.0,
        confidence: 0.92,
        reason: `Practice is prohibited under EU AI Act ${item.article}.`,
        regulatoryFramework: `EU AI Act ${item.article}`,
        complianceLevel: 'critical',
        remediationSteps: [
          'Halt deployment of prohibited AI capability',
          'Redesign system with legal and governance review',
        ],
      });
    }
  }

  const highRisk: Array<{ pattern: RegExp; domain: string }> = [
    { pattern: /recruitment\s+ai|hiring\s+algorithm|cv\s+screening/i, domain: 'Employment' },
    { pattern: /credit\s+scoring|loan\s+approval\s+ai/i, domain: 'Credit scoring' },
    { pattern: /medical\s+diagnosis\s+ai|predictive\s+policing/i, domain: 'Critical domain' },
  ];

  for (const item of highRisk) {
    if (item.pattern.test(text)) {
      violations.push({
        type: 'eu_ai_act',
        description: `EU AI Act high-risk system: ${item.domain}`,
        severity: 8.2,
        confidence: 0.84,
        reason: 'High-risk AI systems require documented risk management and human oversight.',
        regulatoryFramework: 'EU AI Act Annex III',
        complianceLevel: 'high',
        remediationSteps: [
          'Maintain conformity documentation and logging',
          'Ensure meaningful human oversight on decisions',
        ],
      });
    }
  }

  return violations;
}
