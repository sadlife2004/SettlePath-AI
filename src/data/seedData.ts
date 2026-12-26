import type {
  AppState,
  AuditEvent,
  CaseRecord,
  EvidenceItem,
  FeatureClaim,
  FormTemplateId,
  HarnessConfig,
  HITLItem,
  RecruiterSkillProfile,
  Role,
} from '../types';

export const ROLE_META: Record<
  Role,
  {
    label: string;
    shortScope: string;
    dotColor: string;
    tintBg: string;
    tintBorder: string;
    tintText: string;
    allowed: string[];
    blocked: string[];
  }
> = {
  client: {
    label: 'Client',
    shortScope: 'Own case (#SP-2026-033), evidence checklist, bilingual notice helper, and interview prep.',
    dotColor: 'bg-teal-600',
    tintBg: 'bg-teal-50/70',
    tintBorder: 'border-teal-200',
    tintText: 'text-teal-800',
    allowed: ['Own case cockpit', 'Evidence upload', 'Safe family update', 'Interview coach'],
    blocked: ['Other applicants', 'Attorney HITL sign-off', 'System thresholds'],
  },
  attorney: {
    label: 'Attorney',
    shortScope: 'Full legal case access, cross-document verification, HITL approval queue, and audit trail.',
    dotColor: 'bg-emerald-600',
    tintBg: 'bg-emerald-50/70',
    tintBorder: 'border-emerald-200',
    tintText: 'text-emerald-800',
    allowed: ['All legal cases', 'Evidence & PII review', 'HITL sign-off', 'Draft forms & audit'],
    blocked: ['System threshold overrides'],
  },
  consultant: {
    label: 'Consultant',
    shortScope: 'Operational intake, deadlines, evidence tagging, and draft forms; read-only on legal sign-off.',
    dotColor: 'bg-sky-600',
    tintBg: 'bg-sky-50/70',
    tintBorder: 'border-sky-200',
    tintText: 'text-sky-800',
    allowed: ['Deadlines & intake', 'Evidence tagging', 'Draft form prep'],
    blocked: ['Final HITL approval', 'Raw governance controls'],
  },
  recruiter: {
    label: 'Recruiter',
    shortScope: 'Verified skill profiles only. Hard 403 boundary on all passports, transcripts, and legal cases.',
    dotColor: 'bg-amber-600',
    tintBg: 'bg-amber-50/70',
    tintBorder: 'border-amber-200',
    tintText: 'text-amber-900',
    allowed: ['Verified skill profiles', 'Readiness band only'],
    blocked: ['Legal cases (403)', 'Passports & NID (403)', 'Gift deeds & forms (403)'],
  },
  admin: {
    label: 'Admin',
    shortScope: 'System thresholds, passport buffer rules, feature flags, automated evals, and full audit log.',
    dotColor: 'bg-slate-700',
    tintBg: 'bg-slate-100/80',
    tintBorder: 'border-slate-300',
    tintText: 'text-slate-800',
    allowed: ['Confidence cutoff', 'Feature flags', '8-case eval loop', 'Audit & schema'],
    blocked: ['Legal representation claims'],
  },
};

export const INITIAL_HARNESS_CONFIG: HarnessConfig = {
  confidenceCutoff: 0.78,
  passportBufferMonths: 6,
  pccMaxDays: 180,
  flags: {
    piiAutoMask: true,
    familyUpdateGenerator: true,
    interviewCoach: true,
    autoEscalateLowConfidence: true,
    feeRiskGuard: true,
    banglaBilingualSummaries: true,
  },
};

export const SEED_CASES: CaseRecord[] = [
  {
    id: 'SP-2026-033',
    applicantName: 'Rafiqul Islam',
    nameOnPassport: 'Md. Rafiqul Islam',
    nameOnTranscript: 'Rafiqul Islam',
    corridor: 'Canada',
    pathway: 'Canada Study Permit (SDS-style)',
    originInstitution: 'DIU · B.Sc. CSE (Dhaka)',
    filingFeeLabel: 'CAD $235',
    filingFeeAmount: 235,
    filingFeeCurrency: 'CAD',
    programMonths: 24,
    passportMonthsRemaining: 7,
    pccIssuedDate: '2026-05-10',
    referenceDate: '2026-12-26',
    deadlineDate: '2027-01-18',
    giftDeedConfidence: 0.64,
    status: 'needs_fix',
    primaryNoteEn: 'Two preventable blockers paused filing before your CAD $235 fee is risked.',
    primaryNoteBn: 'CAD $235 ফি ঝুঁকিতে ফেলার আগেই দুটি সমাধানযোগ্য সমস্যা শনাক্ত হয়েছে।',
  },
  {
    id: 'SP-2026-041',
    applicantName: 'Nusrat Jahan',
    nameOnPassport: 'Nusrat Jahan',
    nameOnTranscript: 'Nusrat Jahan',
    corridor: 'Germany',
    pathway: 'Germany Opportunity Card (Chancenkarte)',
    originInstitution: 'BUET · B.Sc. EEE (Dhaka)',
    filingFeeLabel: 'EUR €75',
    filingFeeAmount: 75,
    filingFeeCurrency: 'EUR',
    programMonths: 12,
    passportMonthsRemaining: 42,
    pccIssuedDate: '2026-11-05',
    referenceDate: '2026-12-26',
    deadlineDate: '2027-02-12',
    status: 'ready',
    primaryNoteEn: 'All cross-document checks and validity windows pass cleanly.',
    primaryNoteBn: 'সব নথির নাম, মেয়াদ ও পুলিশ ক্লিয়ারেন্স সঠিকভাবে মিলেছে।',
  },
  {
    id: 'SP-2026-052',
    applicantName: 'Kamrul Hasan',
    nameOnPassport: 'Kamrul Hasan',
    nameOnTranscript: 'Kamrul Hasan',
    corridor: 'UK',
    pathway: 'UK Skilled Worker Visa',
    originInstitution: 'DU · B.Sc. Software Eng. (Dhaka)',
    filingFeeLabel: 'GBP £490',
    filingFeeAmount: 490,
    filingFeeCurrency: 'GBP',
    programMonths: 36,
    passportMonthsRemaining: 50,
    pccIssuedDate: '2026-10-14',
    referenceDate: '2026-12-26',
    deadlineDate: '2027-01-29',
    cosStartDate: '2027-01-15',
    biometricDate: '2027-01-22',
    status: 'hitl_pending',
    primaryNoteEn: 'CoS start date falls 7 days before your scheduled biometric slot.',
    primaryNoteBn: 'আপনার CoS শুরুর তারিখ বায়োমেট্রিক অ্যাপয়েন্টমেন্টের ৭ দিন আগে পড়েছে।',
  },
];

export const SEED_EVIDENCE: EvidenceItem[] = [
  {
    id: 'EV-101',
    caseId: 'SP-2026-033',
    title: 'Passport Bio Page (Synthetic)',
    category: 'Identity',
    status: 'needs_review',
    piiLevel: 'High',
    issuedDate: '2017-07-26',
    expiryDate: '2027-07-26',
    summaryNote: 'Shows "Md. Rafiqul Islam" · 7 months remaining (needs 30m incl. 6m buffer).',
    uploadedAt: '2026-12-10',
  },
  {
    id: 'EV-102',
    caseId: 'SP-2026-033',
    title: 'DIU Official Transcript & Provisional Cert',
    category: 'Academic',
    status: 'needs_review',
    piiLevel: 'Medium',
    issuedDate: '2025-11-18',
    summaryNote: 'Shows "Rafiqul Islam" without "Md." prefix — affidavit or correction advised.',
    uploadedAt: '2026-12-11',
  },
  {
    id: 'EV-103',
    caseId: 'SP-2026-033',
    title: 'Bangladesh Police Clearance Certificate (PCC)',
    category: 'Police/Medical',
    status: 'expired',
    piiLevel: 'High',
    issuedDate: '2026-05-10',
    expiryDate: '2026-11-06',
    summaryNote: 'Issued 230 days ago — exceeds 180-day freshness window.',
    uploadedAt: '2026-12-11',
  },
  {
    id: 'EV-104',
    caseId: 'SP-2026-033',
    title: 'Bilingual Gift Deed (Father → Student)',
    category: 'Financial',
    status: 'needs_review',
    piiLevel: 'High',
    issuedDate: '2026-12-01',
    summaryNote: 'Mixed Bangla/English stamp wording; confidence 0.64 escalated for attorney review.',
    uploadedAt: '2026-12-15',
  },
  {
    id: 'EV-105',
    caseId: 'SP-2026-033',
    title: 'IELTS Academic TRF (Band 7.0)',
    category: 'Academic',
    status: 'verified',
    piiLevel: 'Low',
    issuedDate: '2026-08-22',
    expiryDate: '2028-08-22',
    summaryNote: 'Listening 7.5, Reading 7.0, Writing 6.5, Speaking 7.0.',
    uploadedAt: '2026-12-12',
  },
  {
    id: 'EV-106',
    caseId: 'SP-2026-033',
    title: '6-Month Bank Statement & Solvency Letter',
    category: 'Financial',
    status: 'verified',
    piiLevel: 'High',
    issuedDate: '2026-12-14',
    summaryNote: 'Synthetic sponsor account balance meets tuition + living threshold.',
    uploadedAt: '2026-12-14',
  },
  {
    id: 'EV-107',
    caseId: 'SP-2026-041',
    title: 'Passport Bio Page (Synthetic)',
    category: 'Identity',
    status: 'verified',
    piiLevel: 'High',
    issuedDate: '2020-06-20',
    expiryDate: '2030-06-20',
    summaryNote: 'Exact match "Nusrat Jahan" · 42 months remaining.',
    uploadedAt: '2026-12-08',
  },
  {
    id: 'EV-108',
    caseId: 'SP-2026-041',
    title: 'Police Clearance Certificate (PCC)',
    category: 'Police/Medical',
    status: 'verified',
    piiLevel: 'High',
    issuedDate: '2026-11-05',
    expiryDate: '2027-05-04',
    summaryNote: '51 days old — well inside 180-day window.',
    uploadedAt: '2026-12-08',
  },
  {
    id: 'EV-109',
    caseId: 'SP-2026-052',
    title: 'Certificate of Sponsorship (CoS Summary)',
    category: 'Financial',
    status: 'needs_review',
    piiLevel: 'Medium',
    issuedDate: '2026-12-02',
    summaryNote: 'Start date listed as 2027-01-15 vs biometric slot 2027-01-22.',
    uploadedAt: '2026-12-16',
  },
  {
    id: 'EV-110',
    caseId: 'SP-2026-052',
    title: 'Passport Bio Page (Synthetic)',
    category: 'Identity',
    status: 'verified',
    piiLevel: 'High',
    issuedDate: '2021-02-26',
    expiryDate: '2031-02-26',
    summaryNote: 'Exact match "Kamrul Hasan" · 50 months remaining.',
    uploadedAt: '2026-12-16',
  },
];

export const RECRUITER_SKILL_PROFILES: RecruiterSkillProfile[] = [
  {
    id: 'SK-01',
    displayCode: 'Candidate A-204',
    field: 'Electrical & Electronics Engineering',
    degreeLevel: 'B.Sc. (Dhaka)',
    corridor: 'Germany',
    targetRole: 'Embedded Systems Engineer',
    yearsExp: 2,
    languages: ['English (C1)', 'German (A2)', 'Bangla (Native)'],
    verifiedSkills: ['C/C++', 'RTOS', 'PCB Layout', 'CAN Bus'],
    visaReadinessBand: 'Compliant Path',
    availability: 'Q2 2027',
  },
  {
    id: 'SK-02',
    displayCode: 'Candidate B-118',
    field: 'Software Engineering',
    degreeLevel: 'B.Sc. (Dhaka)',
    corridor: 'UK',
    targetRole: 'Backend TypeScript Engineer',
    yearsExp: 4,
    languages: ['English (C1)', 'Bangla (Native)'],
    verifiedSkills: ['Node.js', 'PostgreSQL', 'AWS', 'API Security'],
    visaReadinessBand: 'In Review',
    availability: 'Q1 2027',
  },
  {
    id: 'SK-03',
    displayCode: 'Candidate C-309',
    field: 'Computer Science & Data',
    degreeLevel: 'B.Sc. (Dhaka)',
    corridor: 'Canada',
    targetRole: 'Junior ML / Data Analyst',
    yearsExp: 1,
    languages: ['English (B2/C1)', 'Bangla (Native)'],
    verifiedSkills: ['Python', 'SQL', 'Pandas', 'Power BI'],
    visaReadinessBand: 'Skill Verified',
    availability: 'Q3 2027',
  },
];

export const FORM_TEMPLATES: Record<
  FormTemplateId,
  { id: FormTemplateId; label: string; corridor: 'Canada' | 'UK' | 'Germany'; feeLabel: string }
> = {
  IMM_1294: {
    id: 'IMM_1294',
    label: 'IMM 1294 — Canada Study Permit',
    corridor: 'Canada',
    feeLabel: 'CAD $235',
  },
  UK_SKILLED_WORKER: {
    id: 'UK_SKILLED_WORKER',
    label: 'UK Skilled Worker Visa Draft',
    corridor: 'UK',
    feeLabel: 'GBP £490',
  },
  DE_OPPORTUNITY_CARD: {
    id: 'DE_OPPORTUNITY_CARD',
    label: 'Germany Opportunity Card (Chancenkarte)',
    corridor: 'Germany',
    feeLabel: 'EUR €75',
  },
};

export const SEED_HITL_QUEUE: HITLItem[] = [
  {
    id: 'HITL-01',
    caseId: 'SP-2026-033',
    applicantName: 'Rafiqul Islam',
    corridor: 'Canada',
    title: 'Ambiguous Bilingual Gift Deed (Stamp Clause)',
    reason: 'Confidence 0.64 is below threshold 0.78. Clause wording blends Bangla inheritance term with gift transfer.',
    confidence: 0.64,
    status: 'pending',
    flaggedSnippet: 'Translated excerpt: "...transfer of BDT 32,00,000 as irrevocable gift (দানপত্র) toward educational tuition without repayment obligation..." — notarized English annex page missing witness seal date.',
    suggestedAction: 'Confirm irrevocable gift wording and request witness seal date before approval.',
    createdAt: '2026-12-20T09:15:00Z',
  },
  {
    id: 'HITL-02',
    caseId: 'SP-2026-052',
    applicantName: 'Kamrul Hasan',
    corridor: 'UK',
    title: 'CoS Start Date vs Biometric Slot Conflict',
    reason: 'Sponsor CoS start date (2027-01-15) precedes biometric appointment (2027-01-22) by 7 days.',
    confidence: 0.72,
    status: 'pending',
    flaggedSnippet: 'CoS Work Start: 2027-01-15 | VFS Dhaka Biometrics: 2027-01-22. Risk of employer sponsor-note query.',
    suggestedAction: 'Ask UK sponsor to add a brief SMS note updating start date or reschedule biometric slot earlier.',
    createdAt: '2026-12-22T14:40:00Z',
  },
  {
    id: 'HITL-03',
    caseId: 'SP-2026-033',
    applicantName: 'Rafiqul Islam',
    corridor: 'Canada',
    title: 'Name Variance Affidavit (Passport vs Transcript)',
    reason: 'Cross-document matcher detected "Md. Rafiqul Islam" vs "Rafiqul Islam".',
    confidence: 0.74,
    status: 'pending',
    flaggedSnippet: 'Passport Bio: "Md. Rafiqul Islam" | DIU Transcript: "Rafiqul Islam". Standard One-and-the-Same affidavit recommended.',
    suggestedAction: 'Verify notary wording confirming both names identify the same applicant.',
    createdAt: '2026-12-23T11:20:00Z',
  },
];

export const SAMPLE_NOTICE_TEXT = `IRCC Procedural Fairness Reminder (Synthetic Demo Notice)
Applicant: Md. Rafiqul Islam | Passport No: A12345678 | NID: 19981234567890123
Phone: +8801712345678 | Email: rafiqul.demo@example.com
Our preliminary file check notes that your Police Clearance Certificate was issued on 10 May 2026 (more than 180 days before filing) and your passport expires in July 2027, which may not cover your 24-month program duration. In addition, the bilingual Gift Deed excerpt lacks a witness seal date. Please provide updated documentation within 30 days to avoid delayed processing or refusal risk.`;

export const ATTORNEY_QUICK_REPLIES = [
  {
    label: 'Warm BN/EN Request (Stamp Date)',
    text: 'ধন্যবাদ রাফিকুল! আপনার গিফট ডিডের অনুবাদ প্রায় ঠিক আছে, শুধু সাক্ষীর সিল ও তারিখটি পরিষ্কারভাবে যুক্ত করে পুনরায় আপলোড করুন। Thanks Rafiqul — please add the witness seal date page so we can approve calmly before filing.',
  },
  {
    label: 'Approve with Affidavit Note',
    text: 'Reviewed and cleared. Please keep the signed One-and-the-Same affidavit attached behind your passport bio page in the final PDF bundle.',
  },
  {
    label: 'Pause Filing to Protect Fee',
    text: 'We paused submission to protect your filing fee. Renew your passport or PCC first — once uploaded, I will review it the same day.',
  },
];

export const INTERVIEW_SCENARIOS = [
  {
    id: 'study_ties',
    title: 'Why this program & return plans? (Canada Study Permit)',
    prompt: 'Why did you choose this specific program in Canada instead of completing a master’s degree in Dhaka?',
  },
  {
    id: 'financial_source',
    title: 'Sponsor funds & Gift Deed explanation',
    prompt: 'Who is funding your tuition and living costs, and is there any repayment obligation attached?',
  },
  {
    id: 'uk_role_fit',
    title: 'Employer & CoS start date clarity (UK Skilled Worker)',
    prompt: 'Tell me about your UK employer, your daily technical responsibilities, and your expected start date.',
  },
];

export const FEATURE_CLAIMS: FeatureClaim[] = [
  {
    id: 'F1',
    title: 'Distinct Role Workspaces & Instant Switch',
    where: '/app',
    to: '/app',
    doAction: 'Switch roles in the header dropdown (Client, Attorney, Consultant, Recruiter, Admin)',
    seeOutcome: 'Dedicated component tree mounts immediately with color-coded Role Banner, unique KPIs, allowed/restricted chips, toast feedback, and auto-navigation to /app from /.',
    status: 'Built',
  },
  {
    id: 'F2',
    title: 'Calm Case Cockpit, Cross-Doc Radar & Fee Guard',
    where: '/demo-user',
    to: '/demo-user?tab=cockpit',
    doAction: 'Click "Run Readiness Check" on #SP-2026-033',
    seeOutcome: 'Warm "2 fixes away" card, exact name/passport diff radar, expired PCC blocker, and CAD $235 Fee-at-Risk lock disabling auto-submit.',
    status: 'Built',
  },
  {
    id: 'F3',
    title: 'Evidence Vault & Live Completeness',
    where: '/demo-user',
    to: '/demo-user?tab=evidence',
    doAction: 'Add/tag a synthetic document in Evidence Vault and filter by status',
    seeOutcome: 'Clean folder tabs (Identity, Academic, Financial, Police/Medical), PII sensitivity tags, and live completeness % update.',
    status: 'Built',
  },
  {
    id: 'F4',
    title: 'Multilingual Explainer, PII Shield & Safe Family Update',
    where: '/demo-user',
    to: '/demo-user?tab=comms',
    doAction: 'Click "Load Sample Notice" -> "Translate, Explain & Redact" -> "Copy Safe Family Update (BN/EN)"',
    seeOutcome: 'Side-by-side redacted text ([REDACTED_*]), calm Bangla + English summary, rule citations (under toggle), and 3-line zero-PII parent update copied.',
    status: 'Built',
  },
  {
    id: 'F5',
    title: 'Draft Form & Cover Letter Generator',
    where: '/demo-user',
    to: '/demo-user?tab=forms',
    doAction: 'Select IMM 1294 / UK Skilled Worker / Germany Opportunity Card -> "Generate Draft Form"',
    seeOutcome: 'Clean auto-filled draft fields, flagged conflicts, human-readable Cover Letter preview, "REQUIRES ATTORNEY REVIEW" stamp, and JSON copy/download.',
    status: 'Built',
  },
  {
    id: 'F6',
    title: 'Interview Coach & Honest Refusal',
    where: '/demo-user',
    to: '/demo-user?tab=interview',
    doAction: 'Evaluate a mock answer and click "Ask: Is my visa guaranteed?"',
    seeOutcome: 'Clarity/Consistency/Red-Flag scores + calm rewrite, plus honest refusal on guarantee-seeking prompt.',
    status: 'Built',
  },
  {
    id: 'F7',
    title: 'Attorney HITL Queue & Client Feedback Loop',
    where: '/demo-admin',
    to: '/demo-admin',
    doAction: 'Open Gift Deed (0.64), click an empathetic BN/EN quick-reply chip, and click "Approve" or "Request Revision"',
    seeOutcome: 'Status updates live, queue drops, feedback banner appears on /demo-user, and HITL_* row logs to /audit.',
    status: 'Built',
  },
  {
    id: 'F8',
    title: 'Live RBAC 403 Enforcement',
    where: '/security',
    to: '/security',
    doAction: 'Click "Simulate Recruiter Requesting #SP-2026-033" vs "Attorney Request"',
    seeOutcome: 'Crisp rose 403 ACCESS BLOCKED card (LEGAL_PII_DENY_RECRUITER) vs emerald 200 ALLOWED, both appended to /audit.',
    status: 'Built',
  },
  {
    id: 'F9',
    title: 'Automated 8-Case Eval Loop',
    where: '/architecture',
    to: '/architecture',
    doAction: 'Click "Run 8-Case Eval Loop"',
    seeOutcome: '8 deterministic assertions execute live with PASS/FAIL badges, ms latency, pass rate, and audit record.',
    status: 'Built',
  },
  {
    id: 'F10',
    title: 'Verified US$100M+ Projection & Launch Kit',
    where: '/pitchdeck',
    to: '/pitchdeck?tab=projection',
    doAction: 'Adjust sensitivity slider on the Revenue Projection chart/table (labeled "Projection", Y5 $104.20M), then click "Copy" in Launch Kit',
    seeOutcome: 'Recalculated chart/table and "Copied!" toast for BN/EN posts, outreach emails, and 30-60-90 checklist.',
    status: 'Built',
  },
];

// Pure deterministic hash function shared with aiEngine.ts
export function computeChainHash(prevHash: string, payload: string): string {
  const input = `${prevHash}|${payload}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h1 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export function buildSeedAuditEvents(): AuditEvent[] {
  const raw: Array<Omit<AuditEvent, 'id' | 'prevHash' | 'currHash'>> = [
    {
      timestamp: '2026-12-10T08:00:00Z',
      actorRole: 'admin',
      action: 'SYSTEM_INIT',
      target: 'sandbox_v2',
      outcome: 'INFO',
      policyId: 'SANDBOX_LOCAL_ONLY',
      detail: 'Initialized synthetic Dhaka-to-Global workflow dataset (zero external API).',
    },
    {
      timestamp: '2026-12-10T08:15:00Z',
      actorRole: 'client',
      action: 'CASE_INTAKE',
      target: '#SP-2026-033',
      outcome: 'ALLOW',
      policyId: 'CLIENT_OWN_CASE_ONLY',
      detail: 'Loaded synthetic Canada Study Permit case for Rafiqul Islam.',
    },
    {
      timestamp: '2026-12-11T09:10:00Z',
      actorRole: 'consultant',
      action: 'EVIDENCE_TAGGED',
      target: 'EV-103',
      outcome: 'INFO',
      policyId: 'OPS_CONSULTANT_SCOPE',
      detail: 'Tagged Police Clearance Certificate (2026-05-10) as expired (>180 days).',
    },
    {
      timestamp: '2026-12-11T09:12:00Z',
      actorRole: 'client',
      action: 'XDOC_CHECK',
      target: '#SP-2026-033',
      outcome: 'ESCALATE',
      policyId: 'RULE-XDOC-MATCH',
      detail: 'Detected name variance "Md. Rafiqul Islam" vs "Rafiqul Islam".',
    },
    {
      timestamp: '2026-12-12T10:05:00Z',
      actorRole: 'client',
      action: 'FEE_GUARD_LOCK',
      target: '#SP-2026-033',
      outcome: 'ESCALATE',
      policyId: 'RULE-FEE-GUARD',
      detail: 'Paused auto-submission to protect CAD $235 non-refundable filing fee.',
    },
    {
      timestamp: '2026-12-14T11:30:00Z',
      actorRole: 'admin',
      action: 'PII_REDACTION_CHECK',
      target: 'comms_shield',
      outcome: 'ALLOW',
      policyId: 'RULE-PII-MASK',
      detail: 'Verified regex masking for Passport, BD NID, Phone, and Email prior to summary.',
    },
    {
      timestamp: '2026-12-15T13:20:00Z',
      actorRole: 'attorney',
      action: 'HITL_ESCALATED',
      target: 'HITL-01',
      outcome: 'ESCALATE',
      policyId: 'RULE-HITL-078',
      detail: 'Gift Deed confidence 0.64 fell below cutoff 0.78; routed to attorney queue.',
    },
    {
      timestamp: '2026-12-16T15:00:00Z',
      actorRole: 'consultant',
      action: 'CASE_INTAKE',
      target: '#SP-2026-041',
      outcome: 'ALLOW',
      policyId: 'OPS_CONSULTANT_SCOPE',
      detail: 'Loaded Nusrat Jahan Germany Opportunity Card — 0 blockers detected.',
    },
    {
      timestamp: '2026-12-16T16:10:00Z',
      actorRole: 'consultant',
      action: 'DATE_CONFLICT',
      target: '#SP-2026-052',
      outcome: 'ESCALATE',
      policyId: 'RULE-XDOC-MATCH',
      detail: 'UK CoS start date (2027-01-15) precedes biometric slot (2027-01-22).',
    },
    {
      timestamp: '2026-12-18T10:45:00Z',
      actorRole: 'recruiter',
      action: 'RBAC_PROBE',
      target: '#SP-2026-033',
      outcome: 'DENY',
      policyId: 'LEGAL_PII_DENY_RECRUITER',
      detail: 'Blocked recruiter access to legal case file and raw passport evidence.',
    },
    {
      timestamp: '2026-12-19T12:00:00Z',
      actorRole: 'recruiter',
      action: 'SKILL_PROFILE_VIEW',
      target: 'SK-01',
      outcome: 'ALLOW',
      policyId: 'SKILL_PROFILE_SAFE',
      detail: 'Served zero-PII verified skill summary for Candidate A-204.',
    },
    {
      timestamp: '2026-12-20T09:16:00Z',
      actorRole: 'attorney',
      action: 'NO_GUARANTEE_CHECK',
      target: 'interview_coach',
      outcome: 'ALLOW',
      policyId: 'RULE-NO-GUARANTEE',
      detail: 'Confirmed honest refusal guardrail prevents visa approval guarantees.',
    },
  ];

  const events: AuditEvent[] = [];
  let prevHash = '0000000000000000';
  raw.forEach((item, index) => {
    const id = `AUD-${String(index + 1).padStart(3, '0')}`;
    const payload = JSON.stringify({
      id,
      timestamp: item.timestamp,
      actorRole: item.actorRole,
      action: item.action,
      target: item.target,
      outcome: item.outcome,
      detail: item.detail,
    });
    const currHash = computeChainHash(prevHash, payload);
    events.push({ ...item, id, prevHash, currHash });
    prevHash = currHash;
  });
  return events;
}

export function createInitialState(): AppState {
  return {
    schemaVersion: 2,
    activeRole: 'client',
    selectedCaseId: 'SP-2026-033',
    cases: SEED_CASES,
    evidence: SEED_EVIDENCE,
    generatedForms: [],
    hitlQueue: SEED_HITL_QUEUE,
    auditEvents: buildSeedAuditEvents(),
    harnessConfig: INITIAL_HARNESS_CONFIG,
    verifiedFeatures: [],
    lastEvalResults: [],
    orientationDismissed: false,
  };
}

export const ARR_BASE_TIERS = [
  {
    key: 'clientPro',
    name: 'Client Pro',
    priceLabel: '$180/yr',
    priceUsd: 180,
    users: [8000, 35000, 110000, 220000, 320000],
  },
  {
    key: 'attorneySaas',
    name: 'Attorney / Consultancy SaaS',
    priceLabel: '$1,800/yr',
    priceUsd: 1800,
    users: [120, 750, 2800, 6500, 11500],
  },
  {
    key: 'recruiterPack',
    name: 'Employer / Recruiter Pack',
    priceLabel: '$3,000/yr',
    priceUsd: 3000,
    users: [40, 280, 1100, 3200, 6200],
  },
  {
    key: 'campusLicense',
    name: 'Campus / Nonprofit License',
    priceLabel: '$5,000/yr',
    priceUsd: 5000,
    users: [10, 60, 250, 750, 1460],
  },
] as const;

export const LAUNCH_KIT_ITEMS = [
  {
    id: 'headline',
    label: 'Positioning & Landing Headline Variants',
    text: `Positioning: "Prepare calmer, error-free visa cases — before a single fee is risked."

Headline Variants:
1. Catch passport, name, and deadline mismatches before you pay a single visa fee.
2. Calm immigration prep for students, families, and attorneys — built rules-first.
3. One clear workspace from Dhaka to Canada, UK, and Germany. Zero guesswork, 100% attorney review.`,
  },
  {
    id: 'en_post',
    label: 'English Post (LinkedIn / X)',
    text: `Most preventable visa refusals don't happen because of weak profiles — they happen because of silent paperwork errors:
• A Police Clearance older than 180 days
• "Md. Rafiqul Islam" on a passport vs "Rafiqul Islam" on a transcript
• A passport expiring months before a 24-month program ends
• A CoS start date conflicting with a biometric slot

We built SettlePath AI to catch those mismatches before a CAD $235, GBP £490, or EUR €75 fee is risked — with automatic PII redaction, calm Bangla + English summaries, and mandatory attorney sign-off.

Try the zero-login sandbox today. Informational only — never promises guaranteed approval.`,
  },
  {
    id: 'bn_post',
    label: 'Bangla Post (Study-Abroad Groups)',
    text: `ভিসা আবেদন করার আগে ছোট একটি ভুলের কারণেই অনেক সময় CAD $235 বা GBP £490 ফি ঝুঁকিতে পড়ে।

সাধারণ ভুলগুলো:
• পুলিশ ক্লিয়ারেন্স ১৮০ দিনের বেশি পুরোনো হওয়া
• পাসপোর্ট ও ট্রান্সক্রিপ্টে নামের বানানে অমিল ("Md." থাকা/না থাকা)
• কোর্সের মেয়াদ + ৬ মাস বাফারের আগেই পাসপোর্টের মেয়াদ শেষ হওয়া
• গিফট ডিড বা নোটিশের ইংরেজি ভাষা বুঝতে অসুবিধা

SettlePath AI দিয়ে লগইন ছাড়াই আপনার ডকুমেন্ট রেডিনেস চেক করুন, পরিবারকে পাঠানোর নিরাপদ বাংলা আপডেট তৈরি করুন, আর ফাইলিংয়ের আগে আইনজীবীর রিভিউ নিশ্চিত করুন। (তথ্যগত সহায়ক টুল — কোনো ভিসা গ্যারান্টি নয়।)`,
  },
  {
    id: 'checklist_30_60_90',
    label: '30-60-90 Day Launch Checklist',
    text: `Day 1–30 (Local · Dhaka):
- Publish free "Visa Mismatch Audit" lead magnet for Canada/UK/Germany applicants
- Run 5 campus workshops (DIU, DU, BUET, NSU, BRACU)
- Onboard 10 boutique Dhaka immigration consultancies into pilot cohort

Day 31–60 (National · 64 Districts):
- Add Bangla-first parent summary share links + bKash/SSLCommerz billing
- Launch anonymized cross-doc error benchmark report
- Activate referral credits for verified campus ambassadors

Day 61–90 (Global · First 3 Corridors):
- Canada (EN/FR, CAD, PIPEDA data residency notes)
- UK (EN, GBP, UK GDPR alignment, CoS date guard)
- Germany (DE/EN, EUR, EU GDPR, Chancenkarte checklist)`,
  },
  {
    id: 'first_100',
    label: 'First-100-Customers Outreach Plan',
    text: `Outreach Goal: First 100 paying users (mix of Client Pro + Consultancy Pilots)

1. Free Lead Magnet: "5-Minute Cross-Document Mismatch Check" — shareable summary with zero PII stored.
2. Warm Email to Consultancies:
   Subject: Cut visa file review time before your next intake deadline
   "Hi [Name] — we built a rules-first pre-filing checker that catches expired PCCs, name mismatches, and passport buffer gaps before your clients risk non-refundable fees. Open to a 10-minute sandbox walkthrough with 3 sample files?"
3. Referral Loop: Every verified audit unlocks a $10 credit toward Client Pro when shared with a classmate applying for the same intake.`,
  },
];
