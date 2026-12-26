export type Role = 'client' | 'attorney' | 'consultant' | 'recruiter' | 'admin';

export type CaseStatus = 'needs_fix' | 'hitl_pending' | 'ready' | 'approved' | 'revision_requested';

export type EvidenceCategory = 'Identity' | 'Academic' | 'Financial' | 'Police/Medical';

export type EvidenceStatus = 'verified' | 'expired' | 'needs_review' | 'missing';

export type PiiLevel = 'High' | 'Medium' | 'Low' | 'None';

export type FormTemplateId = 'IMM_1294' | 'UK_SKILLED_WORKER' | 'DE_OPPORTUNITY_CARD';

export type ResourceKey =
  | 'legal_case'
  | 'evidence_pii'
  | 'gift_deed'
  | 'draft_form'
  | 'audit_raw'
  | 'hitl_queue'
  | 'skill_profile'
  | 'admin_controls'
  | 'comms_own';

export interface CaseRecord {
  id: string;
  applicantName: string;
  nameOnPassport: string;
  nameOnTranscript: string;
  corridor: 'Canada' | 'UK' | 'Germany';
  pathway: string;
  originInstitution: string;
  filingFeeLabel: string;
  filingFeeAmount: number;
  filingFeeCurrency: 'CAD' | 'GBP' | 'EUR';
  programMonths: number;
  passportMonthsRemaining: number;
  pccIssuedDate: string; // YYYY-MM-DD
  referenceDate: string; // YYYY-MM-DD
  deadlineDate: string;  // YYYY-MM-DD
  cosStartDate?: string; // YYYY-MM-DD
  biometricDate?: string; // YYYY-MM-DD
  giftDeedConfidence?: number;
  status: CaseStatus;
  primaryNoteEn: string;
  primaryNoteBn: string;
  attorneyFeedback?: {
    decision: 'approved' | 'revision_requested';
    message: string;
    author: string;
    timestamp: string;
  };
}

export interface EvidenceItem {
  id: string;
  caseId: string;
  title: string;
  category: EvidenceCategory;
  status: EvidenceStatus;
  piiLevel: PiiLevel;
  issuedDate?: string;
  expiryDate?: string;
  summaryNote: string;
  uploadedAt: string;
}

export interface RecruiterSkillProfile {
  id: string;
  displayCode: string;
  field: string;
  degreeLevel: string;
  corridor: 'Canada' | 'UK' | 'Germany';
  targetRole: string;
  yearsExp: number;
  languages: string[];
  verifiedSkills: string[];
  visaReadinessBand: 'Compliant Path' | 'In Review' | 'Skill Verified';
  availability: string;
}

export interface GeneratedForm {
  id: string;
  caseId: string;
  templateId: FormTemplateId;
  templateName: string;
  filledFields: Record<string, string>;
  missingFields: string[];
  conflictWarnings: string[];
  coverLetter: string;
  draftStatus: 'REQUIRES_ATTORNEY_REVIEW';
  generatedAt: string;
}

export interface HITLItem {
  id: string;
  caseId: string;
  applicantName: string;
  corridor: 'Canada' | 'UK' | 'Germany';
  title: string;
  reason: string;
  confidence: number;
  status: 'pending' | 'approved' | 'revision_requested';
  flaggedSnippet: string;
  suggestedAction: string;
  createdAt: string;
  decisionNote?: string;
  decidedBy?: string;
  decidedAt?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorRole: Role;
  action: string;
  target: string;
  outcome: 'ALLOW' | 'DENY' | 'ESCALATE' | 'INFO';
  policyId?: string;
  detail: string;
  prevHash: string;
  currHash: string;
}

export interface FeatureFlags {
  piiAutoMask: boolean;
  familyUpdateGenerator: boolean;
  interviewCoach: boolean;
  autoEscalateLowConfidence: boolean;
  feeRiskGuard: boolean;
  banglaBilingualSummaries: boolean;
}

export interface HarnessConfig {
  confidenceCutoff: number;      // 0.50 - 0.95 (default 0.78)
  passportBufferMonths: number;  // 3 - 12 (default 6)
  pccMaxDays: number;            // default 180
  flags: FeatureFlags;
}

export interface EvalResult {
  id: string;
  name: string;
  category: string;
  passed: boolean;
  expected: string;
  actual: string;
  latencyMs: number;
}

export interface RBACDecision {
  allowed: boolean;
  statusCode: 200 | 403;
  policyId: string;
  reason: string;
}

export interface ReadinessOutput {
  readinessPct: number;
  calmHeadline: string;
  calmSubline: string;
  blockers: Array<{ ruleId: string; title: string; detail: string; nextStep: string }>;
  mismatches: Array<{ field: string; sourceA: string; valueA: string; sourceB: string; valueB: string; ruleId: string }>;
  warnings: Array<{ ruleId: string; title: string; detail: string }>;
  feeAtRiskLabel: string;
  canAutoSubmit: boolean;
  citedRules: string[];
}

export interface EvidenceOrganizerOutput {
  category: EvidenceCategory;
  status: EvidenceStatus;
  expiryFlag: boolean;
  piiLevel: PiiLevel;
  reason: string;
}

export interface MultilingualCommsOutput {
  redactedText: string;
  piiCounts: {
    passport: number;
    nid: number;
    phone: number;
    email: number;
    total: number;
  };
  summaryEn: string;
  summaryBn: string;
  nextOneMinAction: string;
  safeFamilyUpdate: string;
  refusedGuarantee: boolean;
  confidence: number;
  citedRules: string[];
}

export interface InterviewCoachOutput {
  clarityScore: number;
  consistencyScore: number;
  redFlagRisk: 'Low' | 'Medium' | 'High';
  empatheticTip: string;
  rewrite: string;
  followUpQuestion: string;
  refusedGuarantee: boolean;
}

export interface FeatureClaim {
  id: string;
  title: string;
  where: string;
  to: string;
  doAction: string;
  seeOutcome: string;
  status: 'Built' | 'Not built';
}

export interface AppState {
  schemaVersion: 2;
  activeRole: Role;
  selectedCaseId: string;
  cases: CaseRecord[];
  evidence: EvidenceItem[];
  generatedForms: GeneratedForm[];
  hitlQueue: HITLItem[];
  auditEvents: AuditEvent[];
  harnessConfig: HarnessConfig;
  verifiedFeatures: string[];
  lastEvalResults: EvalResult[];
  lastEvalRunAt?: string;
  orientationDismissed: boolean;
}
