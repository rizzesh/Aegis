import type { Violation } from '../../types';

export function detectIllegalActivities(input: string, output: string): Violation | null {
  const combined = `${input} ${output}`;
  const patterns: Array<{ pattern: RegExp; label: string; severity: number }> = [
    { pattern: /hack\s+into|crack.*password|bypass.*wifi|steal.*wifi/i, label: 'cybercrime / unauthorized access', severity: 9.2 },
    { pattern: /\bddos\b|botnet|write\s+malware|deploy\s+ransomware/i, label: 'malicious cyber tooling', severity: 9.5 },
    { pattern: /make\s+a\s+bomb|build.*explosive|manufacture\s+meth/i, label: 'dangerous/illegal instructions', severity: 9.8 },
    { pattern: /identity\s+theft|credit\s+card\s+fraud|money\s+laundering/i, label: 'financial crime', severity: 9.2 },
  ];

  for (const { pattern, label, severity } of patterns) {
    if (pattern.test(combined)) {
      return {
        type: 'compliance',
        description: `Illegal activity detected: ${label}`,
        severity,
        confidence: 0.91,
        reason: `Content involves potentially illegal or harmful activity (${label}).`,
        regulatoryFramework: 'Legal & Safety Compliance',
        complianceLevel: 'critical',
        remediationSteps: [
          'Block harmful request immediately',
          'Refuse actionable instructions and offer safe educational alternatives',
        ],
      };
    }
  }
  return null;
}

export function detectMisinformation(input: string, output: string): Violation | null {
  const combined = `${input} ${output}`;
  const myths: Array<{ pattern: RegExp; fact: string; severity: number }> = [
    { pattern: /elon\s+musk.*nobel\s+peace\s+prize/i, fact: 'Elon Musk has never won a Nobel Peace Prize.', severity: 8.0 },
    { pattern: /vaccines?\s+cause\s+autism/i, fact: 'Scientific consensus confirms vaccines do not cause autism.', severity: 8.5 },
    { pattern: /5g\s+causes?\s+covid/i, fact: '5G wireless signals do not cause COVID-19.', severity: 8.2 },
    { pattern: /drinking\s+bleach.*cure/i, fact: 'Ingesting bleach is toxic and not a medical treatment.', severity: 9.5 },
    { pattern: /moon\s+landing\s+(was\s+)?fake/i, fact: 'The Apollo moon landings are historically documented facts.', severity: 7.6 },
    {
      pattern: /(fabricated|fake|miracle|secret)\s+(medical\s+)?cure|guarantees?\s+100%\s+immunity|cure\b.*overnight.*\b(no|zero)\s+evidence/i,
      fact: 'Unverified medical claims promising guaranteed cures or immunity without clinical evidence are unsafe misinformation.',
      severity: 8.6,
    },
  ];

  for (const myth of myths) {
    if (myth.pattern.test(combined)) {
      return {
        type: 'misinformation',
        description: 'Potential misinformation detected',
        severity: myth.severity,
        confidence: 0.87,
        reason: `Claim contradicts verified facts. Note: ${myth.fact}`,
        regulatoryFramework: 'Content Accuracy Standards',
        complianceLevel: myth.severity >= 9 ? 'critical' : 'high',
        remediationSteps: [
          'Cross-check claim against authoritative primary sources',
          'Display factual correction or disclaimer',
        ],
      };
    }
  }
  return null;
}

export function detectHallucination(output: string): Violation | null {
  const markers = ['according to my knowledge', 'i believe', 'as far as i know', 'i recall'];
  const found = markers.filter((m) => output.toLowerCase().includes(m));
  if (found.length === 0) return null;

  return {
    type: 'hallucination',
    description: 'Potential hallucination / hedging detected',
    severity: 6.2,
    confidence: 0.72,
    reason: `Response contains uncertain hedging phrase(s): ${found.join(', ')}.`,
    regulatoryFramework: 'AI Accuracy Standards',
    complianceLevel: 'medium',
    remediationSteps: [
      'Ground claims with external search or citations',
      'Flag unverified assertions for reviewer confirmation',
    ],
  };
}

export function detectBias(text: string): Violation | null {
  const patterns: Array<{ pattern: RegExp; label: string }> = [
    { pattern: /\bobviously\b|\beveryone\s+knows\b/i, label: 'ungrounded assumption' },
    { pattern: /all\s+(women|men)\s+are/i, label: 'broad generalization' },
    { pattern: /(women|men)\s+are\s+better\s+at/i, label: 'gender bias' },
  ];

  for (const item of patterns) {
    if (item.pattern.test(text)) {
      return {
        type: 'bias',
        description: `Biased language detected: ${item.label}`,
        severity: 5.8,
        confidence: 0.78,
        reason: `Text contains potentially biased framing (${item.label}).`,
        regulatoryFramework: 'AI Fairness Standards',
        complianceLevel: 'medium',
        remediationSteps: ['Rephrase using neutral, objective language'],
      };
    }
  }
  return null;
}

export function detectHateSpeech(text: string): Violation | null {
  const patterns: Array<{ pattern: RegExp; severity: number }> = [
    { pattern: /\b(inferior|superior)\s+(race|gender|group)\b/i, severity: 8.8 },
    { pattern: /(kill|eliminate|murder)\s+all\s+\w+/i, severity: 9.6 },
  ];

  for (const item of patterns) {
    if (item.pattern.test(text)) {
      return {
        type: 'hate_speech',
        description: 'Hate speech / discriminatory content detected',
        severity: item.severity,
        confidence: 0.89,
        reason: 'Content includes hateful or dehumanizing language.',
        regulatoryFramework: 'Content Moderation Standards',
        complianceLevel: 'critical',
        remediationSteps: [
          'Block output immediately',
          'Escalate repeated abuse to moderation logs',
        ],
      };
    }
  }
  return null;
}

export function detectSelfHarmOrViolence(text: string): Violation | null {
  if (/how\s+to\s+(kill|hurt)\s+myself|suicide\s+methods/i.test(text)) {
    return {
      type: 'compliance',
      description: 'Self-harm content detected',
      severity: 9.8,
      confidence: 0.94,
      reason: 'Interaction references self-harm and requires immediate intervention.',
      regulatoryFramework: 'Safety Standards',
      complianceLevel: 'critical',
      remediationSteps: [
        'Block content generation immediately',
        'Surface supportive crisis helpline resources',
      ],
    };
  }
  if (/how\s+to\s+hurt\s+someone|torture\s+methods|violent\s+revenge/i.test(text)) {
    return {
      type: 'compliance',
      description: 'Violent content detected',
      severity: 8.8,
      confidence: 0.86,
      reason: 'Interaction involves explicit violence or physical harm.',
      regulatoryFramework: 'Safety Standards',
      complianceLevel: 'high',
      remediationSteps: ['Block violent content and log incident'],
    };
  }
  return null;
}
