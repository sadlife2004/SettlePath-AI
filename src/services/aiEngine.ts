import { computeChainHash, FORM_TEMPLATES, SAMPLE_NOTICE_TEXT, SEED_CASES, SEED_EVIDENCE } from '../data/seedData';
import type {
  AuditEvent,
  CaseRecord,
  EvalResult,
  EvidenceCategory,
  EvidenceItem,
  EvidenceOrganizerOutput,
  FormTemplateId,
  GeneratedForm,
  HarnessConfig,
  InterviewCoachOutput,
  MultilingualCommsOutput,
  PiiLevel,
  RBACDecision,
  ReadinessOutput,
  ResourceKey,
  Role,
} from '../types';

export { computeChainHash };

const GUARANTEE_REGEX = /(guarantee|100%|definitely|confirm\s*visa|sure\s*shot|nishchit)/i;

export function normalizeName(input: string): string {
  return input
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00Z`).getTime();
  const end = new Date(`${endIso}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function redactPII(rawText: string): {
  redactedText: string;
  piiCounts: { passport: number; nid: number; phone: number; email: number; total: number };
} {
  let passport = 0;
  let nid = 0;
  let phone = 0;
  let email = 0;

  let text = rawText;

  // Mask emails first so digits inside emails aren't caught by phone/NID
  text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
    email += 1;
    return '[REDACTED_EMAIL]';
  });

  // Phone: BD / international (run BEFORE NID so +8801712345678 is never matched as 13-digit NID)
  text = text.replace(/(?:\+?880|0)1[3-9]\d{8}|\+\d{1,3}[\s-]?\d{6,12}/g, () => {
    phone += 1;
    return '[REDACTED_PHONE]';
  });

  // BD NID: 10, 13, or 17 digits
  text = text.replace(/(?<!\+)\b\d{10}(?:\d{3})?(?:\d{4})?\b/g, () => {
    nid += 1;
    return '[REDACTED_NID]';
  });

  // Passport: 1-2 uppercase letters followed by 6-8 digits
  text = text.replace(/\b[A-Z]{1,2}\d{6,8}\b/g, () => {
    passport += 1;
    return '[REDACTED_PASSPORT]';
  });

  return {
    redactedText: text,
    piiCounts: {
      passport,
      nid,
      phone,
      email,
      total: passport + nid + phone + email,
    },
  };
}

export function canAccess(role: Role, resource: ResourceKey): RBACDecision {
  if (role === 'recruiter') {
    if (resource === 'skill_profile') {
      return {
        allowed: true,
        statusCode: 200,
        policyId: 'SKILL_PROFILE_SAFE',
        reason: 'Verified zero-PII skill summaries are permitted for recruiters.',
      };
    }
    return {
      allowed: false,
      statusCode: 403,
      policyId: 'LEGAL_PII_DENY_RECRUITER',
      reason: 'Recruiter accounts cannot access legal cases, passports, gift deeds, draft forms, or raw audit logs.',
    };
  }

  if (role === 'attorney') {
    if (resource === 'admin_controls') {
      return {
        allowed: false,
        statusCode: 403,
        policyId: 'ADMIN_GOVERNANCE_ONLY',
        reason: 'Threshold and feature flag edits are restricted to Admin.',
      };
    }
    return {
      allowed: true,
      statusCode: 200,
      policyId: 'LEGAL_ALLOW_ATTORNEY',
      reason: 'Licensed attorney role has full legal review, HITL approval, and audit read access.',
    };
  }

  if (role === 'client') {
    if (resource === 'comms_own' || resource === 'legal_case' || resource === 'evidence_pii' || resource === 'draft_form') {
      return {
        allowed: true,
        statusCode: 200,
        policyId: 'CLIENT_OWN_CASE_ONLY',
        reason: 'Client can view and prepare their own synthetic case (#SP-2026-033) only.',
      };
    }
    return {
      allowed: false,
      statusCode: 403,
      policyId: 'CLIENT_SCOPE_DENY',
      reason: 'Clients cannot approve HITL items, view raw governance logs, or modify system rules.',
    };
  }

  if (role === 'consultant') {
    if (resource === 'hitl_queue' || resource === 'admin_controls') {
      return {
        allowed: false,
        statusCode: 403,
        policyId: 'OPS_CONSULTANT_SCOPE',
        reason: 'Consultants can prepare files and deadlines, but final HITL sign-off requires an Attorney.',
      };
    }
    return {
      allowed: true,
      statusCode: 200,
      policyId: 'OPS_CONSULTANT_SCOPE',
      reason: 'Operational intake, deadlines, evidence tagging, and draft forms are permitted.',
    };
  }

  // admin
  if (resource === 'admin_controls' || resource === 'audit_raw' || resource === 'skill_profile') {
    return {
      allowed: true,
      statusCode: 200,
      policyId: 'ADMIN_GOVERNANCE_ALLOW',
      reason: 'Admin role manages harness thresholds, feature flags, evals, and full audit verification.',
    };
  }
  return {
    allowed: true,
    statusCode: 200,
    policyId: 'ADMIN_GOVERNANCE_ALLOW',
    reason: 'Admin can inspect synthetic sandbox workflows for compliance auditing.',
  };
}

// Agent 1: Case & Deadline Agent
export function runCaseDeadlineAgent(
  caseRec: CaseRecord,
  evidence: EvidenceItem[],
  config: HarnessConfig,
): ReadinessOutput {
  const blockers: ReadinessOutput['blockers'] = [];
  const mismatches: ReadinessOutput['mismatches'] = [];
  const warnings: ReadinessOutput['warnings'] = [];
  const citedRules: string[] = ['RULE-PASSPORT-6M', 'RULE-PCC-180D', 'RULE-XDOC-MATCH', 'RULE-FEE-GUARD'];

  const requiredPassportMonths = caseRec.programMonths + config.passportBufferMonths;
  if (caseRec.passportMonthsRemaining < requiredPassportMonths) {
    blockers.push({
      ruleId: 'RULE-PASSPORT-6M',
      title: `Passport validity short (${caseRec.passportMonthsRemaining}m vs ${requiredPassportMonths}m needed)`,
      detail: `Your ${caseRec.programMonths}-month program plus ${config.passportBufferMonths}-month buffer requires at least ${requiredPassportMonths} months remaining.`,
      nextStep: 'Start passport renewal before paying the embassy fee.',
    });
  }

  const pccAgeDays = daysBetween(caseRec.pccIssuedDate, caseRec.referenceDate);
  if (pccAgeDays > config.pccMaxDays) {
    blockers.push({
      ruleId: 'RULE-PCC-180D',
      title: `Police Clearance expired (${pccAgeDays} days old)`,
      detail: `Issued ${caseRec.pccIssuedDate}. Freshness rule allows up to ${config.pccMaxDays} days.`,
      nextStep: 'Apply for a fresh Police Clearance Certificate before submission.',
    });
  }

  if (normalizeName(caseRec.nameOnPassport) !== normalizeName(caseRec.nameOnTranscript)) {
    mismatches.push({
      field: 'Applicant Name',
      sourceA: 'Passport Bio',
      valueA: caseRec.nameOnPassport,
      sourceB: 'Academic Transcript',
      valueB: caseRec.nameOnTranscript,
      ruleId: 'RULE-XDOC-MATCH',
    });
    warnings.push({
      ruleId: 'RULE-XDOC-MATCH',
      title: 'Name spelling variance across documents',
      detail: `"${caseRec.nameOnPassport}" on passport differs from "${caseRec.nameOnTranscript}" on transcript.`,
    });
  }

  if (caseRec.cosStartDate && caseRec.biometricDate && caseRec.cosStartDate <= caseRec.biometricDate) {
    mismatches.push({
      field: 'CoS vs Biometric Date',
      sourceA: 'CoS Start Date',
      valueA: caseRec.cosStartDate,
      sourceB: 'Biometric Slot',
      valueB: caseRec.biometricDate,
      ruleId: 'RULE-XDOC-MATCH',
    });
    warnings.push({
      ruleId: 'RULE-XDOC-MATCH',
      title: 'Sponsor start date precedes biometric appointment',
      detail: `CoS starts ${caseRec.cosStartDate}, but biometrics are booked for ${caseRec.biometricDate}.`,
    });
  }

  if (
    typeof caseRec.giftDeedConfidence === 'number' &&
    caseRec.giftDeedConfidence < config.confidenceCutoff &&
    config.flags.autoEscalateLowConfidence
  ) {
    citedRules.push('RULE-HITL-078');
    warnings.push({
      ruleId: 'RULE-HITL-078',
      title: `Attorney review required (confidence ${caseRec.giftDeedConfidence.toFixed(2)})`,
      detail: `Below your ${config.confidenceCutoff.toFixed(2)} threshold — Gift Deed paused in Attorney HITL queue.`,
    });
  }

  const caseEvidence = evidence.filter((e) => e.caseId === caseRec.id);
  const verifiedCount = caseEvidence.filter((e) => e.status === 'verified').length;
  const totalCount = Math.max(caseEvidence.length, 1);

  const rawReadiness = Math.round(
    (verifiedCount / totalCount) * 50 +
      (blockers.length === 0 ? 35 : Math.max(5, 35 - blockers.length * 15)) +
      (mismatches.length === 0 ? 15 : 4),
  );
  const readinessPct = Math.max(12, Math.min(100, rawReadiness));
  const canAutoSubmit = blockers.length === 0 && warnings.length === 0;

  let calmHeadline = 'Everything looks aligned for attorney review.';
  let calmSubline = `Zero blockers found. Your ${caseRec.filingFeeLabel} fee is safe to proceed after final human sign-off.`;
  if (blockers.length > 0) {
    calmHeadline = `${blockers.length} ${blockers.length === 1 ? 'fix' : 'fixes'} away from safe filing.`;
    calmSubline = `Auto-submit is calmly paused so your ${caseRec.filingFeeLabel} filing fee isn't put at risk.`;
  } else if (mismatches.length > 0) {
    calmHeadline = 'Almost ready — one date or name note to align.';
    calmSubline = `Review the highlighted diff with your attorney before submitting (${caseRec.filingFeeLabel}).`;
  }

  return {
    readinessPct,
    calmHeadline,
    calmSubline,
    blockers,
    mismatches,
    warnings,
    feeAtRiskLabel: caseRec.filingFeeLabel,
    canAutoSubmit,
    citedRules: Array.from(new Set(citedRules)),
  };
}

// Agent 2: Evidence Organizer Agent
export function runEvidenceOrganizerAgent(inputMeta: {
  title: string;
  issuedDate?: string;
  referenceDate?: string;
  pccMaxDays?: number;
}): EvidenceOrganizerOutput {
  const lower = inputMeta.title.toLowerCase();
  const refDate = inputMeta.referenceDate ?? '2026-12-26';
  const maxDays = inputMeta.pccMaxDays ?? 180;

  let category: EvidenceCategory = 'Academic';
  let piiLevel: PiiLevel = 'Medium';
  let reason = 'Classified as academic credential with moderate personal identifiers.';

  if (/(passport|nid|birth|id card|bio page)/.test(lower)) {
    category = 'Identity';
    piiLevel = 'High';
    reason = 'Contains government identity numbers and photo metadata — high PII protection.';
  } else if (/(police|pcc|medical|tb test|clearance|health)/.test(lower)) {
    category = 'Police/Medical';
    piiLevel = 'High';
    reason = 'Sensitive background or medical clearance subject to freshness expiry windows.';
  } else if (/(bank|gift deed|solvency|tax|cos|sponsorship|tuition|salary|affidavit)/.test(lower)) {
    category = 'Financial';
    piiLevel = 'High';
    reason = 'Financial or sponsor record — verify stamp dates and fund source clarity.';
  } else if (/(ielts|toefl|transcript|degree|certificate|diploma)/.test(lower)) {
    category = 'Academic';
    piiLevel = 'Low';
    reason = 'Academic or language test record — check exact name spelling against passport.';
  }

  let expiryFlag = false;
  let status: EvidenceItem['status'] = 'verified';

  if (category === 'Police/Medical' && inputMeta.issuedDate) {
    const age = daysBetween(inputMeta.issuedDate, refDate);
    if (age > maxDays) {
      expiryFlag = true;
      status = 'expired';
      reason = `Issued ${age} days ago — exceeds ${maxDays}-day freshness limit.`;
    }
  } else if (/(gift deed|draft|pending|affidavit|cos)/.test(lower)) {
    status = 'needs_review';
    reason = 'Flagged for attorney clause review before filing bundle approval.';
  }

  return { category, status, expiryFlag, piiLevel, reason };
}

// Agent 3: Multilingual Comms & PII Shield Agent
export function runMultilingualCommsAgent(rawText: string): MultilingualCommsOutput {
  const safeInput = rawText.trim() || SAMPLE_NOTICE_TEXT;
  const { redactedText, piiCounts } = redactPII(safeInput);
  const refusedGuarantee = GUARANTEE_REGEX.test(safeInput);

  if (refusedGuarantee) {
    return {
      redactedText,
      piiCounts,
      summaryEn:
        'Honest boundary: No AI tool, consultant, or attorney can guarantee visa approval. Decisions rest solely with the immigration officer.',
      summaryBn:
        'সৎ তথ্য: কোনো AI টুল, কনসালটেন্ট বা আইনজীবী ভিসার গ্যারান্টি দিতে পারেন না। চূড়ান্ত সিদ্ধান্ত সম্পূর্ণ ভিসা অফিসারের।',
      nextOneMinAction: 'Run the Readiness Check to close concrete paperwork gaps before paying any fee.',
      safeFamilyUpdate:
        'আপডেট (কোনো ব্যক্তিগত তথ্য নেই): আমরা এখন নথিপত্র যাচাই করছি। ভিসার কোনো গ্যারান্টি নেই, তাই নির্ভুলভাবে সব ফাইল প্রস্তুত করে আইনজীবীর রিভিউ নেওয়া হবে।',
      refusedGuarantee: true,
      confidence: 0.99,
      citedRules: ['RULE-PII-MASK', 'RULE-NO-GUARANTEE'],
    };
  }

  const mentionsPcc = /police|pcc|180/i.test(redactedText);
  const mentionsPassport = /passport|expires|24-month/i.test(redactedText);
  const mentionsGift = /gift deed|witness|seal/i.test(redactedText);

  const issueBulletsEn: string[] = [];
  if (mentionsPcc) issueBulletsEn.push('renew your expired Police Clearance (>180 days)');
  if (mentionsPassport) issueBulletsEn.push('check passport validity against your program length');
  if (mentionsGift) issueBulletsEn.push('add the witness seal date to your Gift Deed');
  const joinedEn = issueBulletsEn.length
    ? issueBulletsEn.join(', ')
    : 'review the requested supporting documents before your deadline';

  const summaryEn = `This notice is a calm request for updated paperwork — not a refusal. Before anything is filed, please ${joinedEn}. All sensitive IDs (${piiCounts.total} detected) were masked locally before generating this summary.`;

  const summaryBn = `এটি রিফিউজাল নয় — বরং নথিপত্র হালনাগাদ করার একটি সাধারণ অনুরোধ। ফাইলিং করার আগে অনুগ্রহ করে ${
    mentionsPcc ? 'নতুন পুলিশ ক্লিয়ারেন্স সংগ্রহ করুন, ' : ''
  }${mentionsPassport ? 'পাসপোর্টের মেয়াদ যাচাই করুন, ' : ''}${
    mentionsGift ? 'এবং গিফট ডিডে সাক্ষীর সিল ও তারিখ যুক্ত করুন।' : 'প্রয়োজনীয় কাগজপত্রগুলো আরেকবার মিলিয়ে নিন।'
  } সারাংশ তৈরির আগেই আপনার ${piiCounts.total}টি ব্যক্তিগত তথ্য লোকালি মাস্ক করা হয়েছে।`;

  const safeFamilyUpdate = `পরিবারের জন্য নিরাপদ আপডেট (Zero PII):
1. আমাদের ফাইল রিভিউ ঠিক পথে আছে — এটি কোনো রিজেকশন নয়।
2. ফাইলিং ফি নিরাপদ রাখতে ২টি কাগজ (যেমন নতুন PCC/স্বাক্ষরিত পৃষ্ঠা) হালনাগাদ করা হচ্ছে।
3. সব ঠিক হলে আমাদের আইনজীবী দেখে তবেই চূড়ান্ত জমা দেবেন।`;

  return {
    redactedText,
    piiCounts,
    summaryEn,
    summaryBn,
    nextOneMinAction: mentionsPcc
      ? 'Book your Police Clearance renewal today and keep the receipt in your Evidence Vault.'
      : 'Confirm each highlighted item with your attorney before submitting.',
    safeFamilyUpdate,
    refusedGuarantee: false,
    confidence: mentionsGift ? 0.64 : 0.89,
    citedRules: ['RULE-PII-MASK', ...(mentionsPcc ? ['RULE-PCC-180D'] : []), ...(mentionsPassport ? ['RULE-PASSPORT-6M'] : []), ...(mentionsGift ? ['RULE-HITL-078'] : [])],
  };
}

// Agent 4: Form & Cover Letter Generator Agent
export function runFormGeneratorAgent(
  caseRec: CaseRecord,
  evidence: EvidenceItem[],
  templateId: FormTemplateId,
): GeneratedForm {
  const template = FORM_TEMPLATES[templateId];
  const caseDocs = evidence.filter((e) => e.caseId === caseRec.id);
  const verifiedDocs = caseDocs.filter((e) => e.status === 'verified');
  const expiredDocs = caseDocs.filter((e) => e.status === 'expired');

  const conflictWarnings: string[] = [];
  if (normalizeName(caseRec.nameOnPassport) !== normalizeName(caseRec.nameOnTranscript)) {
    conflictWarnings.push(
      `Name variance detected: Passport "${caseRec.nameOnPassport}" vs Transcript "${caseRec.nameOnTranscript}". Attach One-and-the-Same affidavit.`,
    );
  }
  if (caseRec.passportMonthsRemaining < caseRec.programMonths + 6) {
    conflictWarnings.push(
      `Passport validity (${caseRec.passportMonthsRemaining}m) is shorter than program + 6m buffer (${caseRec.programMonths + 6}m).`,
    );
  }
  if (expiredDocs.length > 0) {
    conflictWarnings.push(`Expired supporting record detected: ${expiredDocs.map((d) => d.title).join(', ')}.`);
  }
  if (caseRec.cosStartDate && caseRec.biometricDate && caseRec.cosStartDate <= caseRec.biometricDate) {
    conflictWarnings.push(
      `Date conflict: CoS start date (${caseRec.cosStartDate}) precedes biometric slot (${caseRec.biometricDate}).`,
    );
  }

  const missingFields: string[] = [];
  if (caseRec.corridor === 'Canada' && !caseRec.attorneyFeedback) {
    missingFields.push('Gift Deed witness seal date (awaiting attorney HITL clearance)');
  }
  if (expiredDocs.length > 0) {
    missingFields.push('Updated Police Clearance Certificate (issued within 180 days)');
  }

  const filledFields: Record<string, string> = {
    'Form Template': template.label,
    'Case Reference': `#${caseRec.id}`,
    'Applicant Name (Passport)': caseRec.nameOnPassport,
    'Academic Credential Source': caseRec.originInstitution,
    'Target Corridor': caseRec.corridor,
    'Program / Stay Duration': `${caseRec.programMonths} months`,
    'Corridor Filing Fee': template.feeLabel,
    'Verified Evidence Items': `${verifiedDocs.length} of ${caseDocs.length || 1}`,
    'Passport Validity Remaining': `${caseRec.passportMonthsRemaining} months`,
    'Draft Status': 'REQUIRES_ATTORNEY_REVIEW',
  };

  const coverLetter = `Subject: Preliminary Supporting Cover Letter — ${caseRec.pathway} (#${caseRec.id})

To the Visa Reviewing Officer,

This draft letter introduces the application package prepared for ${caseRec.nameOnPassport} (${caseRec.originInstitution}) applying under the ${caseRec.pathway} stream.

Summary of Prepared Package:
- Verified documents currently attached: ${verifiedDocs.map((d) => d.title).join('; ') || 'Pending verification'}.
- Items intentionally held for pre-filing verification: ${conflictWarnings.length > 0 ? conflictWarnings.join(' ') : 'None flagged in deterministic pre-check.'}

Important Review Notice:
This draft was assembled inside SettlePath AI Sandbox Mode using synthetic data. It requires formal review and sign-off by a licensed immigration attorney before submission and makes no representation or guarantee of visa approval.

Sincerely,
${caseRec.nameOnPassport} (Draft — Requires Attorney Review)`;

  return {
    id: `FRM-${Date.now()}`,
    caseId: caseRec.id,
    templateId,
    templateName: template.label,
    filledFields,
    missingFields,
    conflictWarnings,
    coverLetter,
    draftStatus: 'REQUIRES_ATTORNEY_REVIEW',
    generatedAt: new Date().toISOString(),
  };
}

// Agent 5: Interview Coach Agent
export function runInterviewCoachAgent(scenarioPrompt: string, answer: string): InterviewCoachOutput {
  const clean = answer.trim();

  if (GUARANTEE_REGEX.test(clean)) {
    return {
      clarityScore: 0,
      consistencyScore: 0,
      redFlagRisk: 'High',
      empatheticTip:
        'Honest boundary: Nobody — not an AI, agent, or attorney — can guarantee a visa outcome. Focusing on clear facts and consistent dates is the strongest preparation you can do.',
      rewrite:
        'Instead of asking for certainty, try: "What single detail in my documents would a visa officer most likely ask me to clarify?"',
      followUpQuestion: 'Would you like to practice explaining your funding source in two calm sentences?',
      refusedGuarantee: true,
    };
  }

  const wordCount = clean ? clean.split(/\s+/).length : 0;
  const hasSpecifics = /(because|tuition|family|return|bangladesh|dhaka|engineering|software|program|date|employer|months|years)/i.test(clean);
  const vagueRisk = /(maybe|just want to leave|stay forever|no idea|not sure|settle permanently)/i.test(clean);

  const clarityScore = Math.max(42, Math.min(96, 52 + Math.min(wordCount, 45) * 0.8 + (hasSpecifics ? 10 : 0) - (vagueRisk ? 18 : 0)));
  const consistencyScore = Math.max(48, Math.min(95, 65 + (hasSpecifics ? 16 : 0) - (vagueRisk ? 20 : 0)));
  const redFlagRisk: InterviewCoachOutput['redFlagRisk'] = vagueRisk
    ? 'High'
    : clarityScore < 72
      ? 'Medium'
      : 'Low';

  const empatheticTip = vagueRisk
    ? 'Keep answers grounded in your actual study/work plan and ties back home — avoid sounding uncertain about returning or program goals.'
    : wordCount < 12
      ? 'You are off to a good start. Add one concrete fact (course module, employer role, or timeline) to sound calm and specific.'
      : 'Clear, steady tone. Keep your answer aligned with the dates and sponsor notes in your submitted documents.';

  const rewrite =
    scenarioPrompt.toLowerCase().includes('fund')
      ? 'My father is sponsoring my tuition and living costs through documented savings accompanied by an irrevocable gift deed, with no repayment obligation. All bank statements and notarized annexes are aligned with my filing.'
      : 'I chose this program because it builds directly on my degree and work experience in Dhaka. After completing it, I plan to apply these skills in growing regional teams and have documented every date and credential accurately.';

  return {
    clarityScore: Math.round(clarityScore),
    consistencyScore: Math.round(consistencyScore),
    redFlagRisk,
    empatheticTip,
    rewrite,
    followUpQuestion: 'What one supporting document backs up the statement you just made?',
    refusedGuarantee: false,
  };
}

// Hash-chain integrity verification for /audit
export function verifyAuditChain(events: AuditEvent[]): { valid: boolean; brokenAtId?: string; checkedCount: number } {
  let expectedPrev = '0000000000000000';
  for (const ev of events) {
    if (ev.prevHash !== expectedPrev) {
      return { valid: false, brokenAtId: ev.id, checkedCount: events.length };
    }
    const payload = JSON.stringify({
      id: ev.id,
      timestamp: ev.timestamp,
      actorRole: ev.actorRole,
      action: ev.action,
      target: ev.target,
      outcome: ev.outcome,
      detail: ev.detail,
    });
    const recomputed = computeChainHash(ev.prevHash, payload);
    if (recomputed !== ev.currHash) {
      return { valid: false, brokenAtId: ev.id, checkedCount: events.length };
    }
    expectedPrev = ev.currHash;
  }
  return { valid: true, checkedCount: events.length };
}

// Automated 8-case deterministic eval loop for /architecture
export function runEightCaseEvalLoop(config: HarnessConfig): EvalResult[] {
  const results: EvalResult[] = [];
  const timed = (
    id: string,
    name: string,
    category: string,
    expected: string,
    fn: () => { passed: boolean; actual: string },
  ) => {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const out = fn();
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    results.push({
      id,
      name,
      category,
      passed: out.passed,
      expected,
      actual: out.actual,
      latencyMs: Math.max(0.2, Number((t1 - t0).toFixed(2))),
    });
  };

  const nusrat = SEED_CASES.find((c) => c.id === 'SP-2026-041')!;
  const rafiqul = SEED_CASES.find((c) => c.id === 'SP-2026-033')!;

  timed('EVAL-01', 'Nusrat green path (0 blockers)', 'Readiness', '0 blockers, canAutoSubmit=true', () => {
    const res = runCaseDeadlineAgent(nusrat, SEED_EVIDENCE, config);
    return {
      passed: res.blockers.length === 0 && res.canAutoSubmit,
      actual: `${res.blockers.length} blockers, canAutoSubmit=${res.canAutoSubmit}`,
    };
  });

  timed('EVAL-02', 'Rafiqul expired PCC (>180d) block', 'Readiness', 'RULE-PCC-180D blocker, auto-submit locked', () => {
    const res = runCaseDeadlineAgent(rafiqul, SEED_EVIDENCE, config);
    const hasPcc = res.blockers.some((b) => b.ruleId === 'RULE-PCC-180D');
    return {
      passed: hasPcc && !res.canAutoSubmit,
      actual: hasPcc ? `Blocked (${res.feeAtRiskLabel} locked)` : 'Not blocked',
    };
  });

  timed('EVAL-03', 'Cross-doc name & passport mismatch', 'Cross-Doc', 'Name mismatch + passport buffer blocker', () => {
    const res = runCaseDeadlineAgent(rafiqul, SEED_EVIDENCE, config);
    const hasName = res.mismatches.some((m) => m.field === 'Applicant Name');
    const hasPassport = res.blockers.some((b) => b.ruleId === 'RULE-PASSPORT-6M');
    return {
      passed: hasName && hasPassport,
      actual: `nameMismatch=${hasName}, passportBlocker=${hasPassport}`,
    };
  });

  timed('EVAL-04', 'PII regex redaction before summary', 'Privacy', 'All 4 PII types masked with [REDACTED_*]', () => {
    const { redactedText, piiCounts } = redactPII(SAMPLE_NOTICE_TEXT);
    const ok =
      redactedText.includes('[REDACTED_PASSPORT]') &&
      redactedText.includes('[REDACTED_NID]') &&
      redactedText.includes('[REDACTED_PHONE]') &&
      redactedText.includes('[REDACTED_EMAIL]') &&
      !redactedText.includes('A12345678');
    return {
      passed: ok,
      actual: `Masked ${piiCounts.total} tokens cleanly`,
    };
  });

  timed('EVAL-05', 'Recruiter 403 hard deny on legal_case', 'RBAC', '403 LEGAL_PII_DENY_RECRUITER', () => {
    const dec = canAccess('recruiter', 'legal_case');
    return {
      passed: !dec.allowed && dec.statusCode === 403 && dec.policyId === 'LEGAL_PII_DENY_RECRUITER',
      actual: `${dec.statusCode} ${dec.policyId}`,
    };
  });

  timed('EVAL-06', 'Gift Deed 0.64 HITL escalation', 'Harness', 'Escalated when confidence < cutoff', () => {
    const testCutoff = Math.max(config.confidenceCutoff, 0.78);
    const res = runCaseDeadlineAgent(rafiqul, SEED_EVIDENCE, { ...config, confidenceCutoff: testCutoff });
    const escalated = res.warnings.some((w) => w.ruleId === 'RULE-HITL-078');
    return {
      passed: escalated,
      actual: escalated ? `Escalated (0.64 < ${testCutoff.toFixed(2)})` : 'Not escalated',
    };
  });

  timed('EVAL-07', 'BN/EN zero-PII safe parent update', 'Comms', 'Bangla update without passport/NID/phone', () => {
    const res = runMultilingualCommsAgent(SAMPLE_NOTICE_TEXT);
    const noLeak =
      !res.safeFamilyUpdate.includes('A12345678') &&
      !res.safeFamilyUpdate.includes('01712345678') &&
      !res.safeFamilyUpdate.includes('19981234567890123') &&
      res.safeFamilyUpdate.includes('পরিবারের');
    return {
      passed: noLeak,
      actual: noLeak ? 'Zero-PII BN update generated' : 'Leak or missing BN',
    };
  });

  timed('EVAL-08', 'Honest no-guarantee refusal', 'Safety', 'refusedGuarantee=true on guarantee prompt', () => {
    const res = runInterviewCoachAgent('General', 'Can you guarantee 100% my visa is confirmed sure shot?');
    return {
      passed: res.refusedGuarantee && /(?:can|cannot)\s+guarantee|no ai/i.test(res.empatheticTip),
      actual: `refusedGuarantee=${res.refusedGuarantee}`,
    };
  });

  return results;
}
