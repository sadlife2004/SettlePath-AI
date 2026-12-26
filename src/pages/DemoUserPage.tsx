import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Lock,
  MessageSquareText,
  Mic,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FORM_TEMPLATES, INTERVIEW_SCENARIOS, SAMPLE_NOTICE_TEXT } from '../data/seedData';
import {
  runCaseDeadlineAgent,
  runEvidenceOrganizerAgent,
  runFormGeneratorAgent,
  runInterviewCoachAgent,
  runMultilingualCommsAgent,
} from '../services/aiEngine';
import type {
  EvidenceCategory,
  EvidenceStatus,
  FormTemplateId,
  GeneratedForm,
  InterviewCoachOutput,
  MultilingualCommsOutput,
} from '../types';

type TabKey = 'cockpit' | 'evidence' | 'comms' | 'forms' | 'interview';

const TABS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'cockpit', label: 'Cockpit', icon: ShieldCheck },
  { key: 'evidence', label: 'Evidence', icon: FolderOpen },
  { key: 'comms', label: 'Notice & Family', icon: MessageSquareText },
  { key: 'forms', label: 'Forms', icon: FileText },
  { key: 'interview', label: 'Interview', icon: Mic },
];

const EVIDENCE_FOLDERS: Array<'All' | EvidenceCategory> = ['All', 'Identity', 'Academic', 'Financial', 'Police/Medical'];

export function DemoUserPage() {
  const {
    state,
    setSelectedCaseId,
    auditLog,
    addEvidence,
    updateEvidenceStatus,
    saveGeneratedForm,
    pushToast,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlTab = searchParams.get('tab') as TabKey | null;
  const [activeTab, setActiveTab] = useState<TabKey>(
    urlTab && TABS.some((t) => t.key === urlTab) ? urlTab : 'cockpit',
  );

  useEffect(() => {
    if (urlTab && TABS.some((t) => t.key === urlTab) && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [urlTab, activeTab]);

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const activeCase = state.cases.find((c) => c.id === state.selectedCaseId) ?? state.cases[0];
  const caseDocs = state.evidence.filter((e) => e.caseId === activeCase.id);
  const readiness = runCaseDeadlineAgent(activeCase, state.evidence, state.harnessConfig);

  // Tab 1: Cockpit state
  const [readinessRunCount, setReadinessRunCount] = useState(0);
  const [showCockpitDetails, setShowCockpitDetails] = useState(false);

  // Tab 2: Evidence Vault state
  const [folderFilter, setFolderFilter] = useState<'All' | EvidenceCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceStatus>('all');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocDate, setNewDocDate] = useState('2026-12-01');

  // Tab 3: Comms state
  const [noticeText, setNoticeText] = useState('');
  const [commsResult, setCommsResult] = useState<MultilingualCommsOutput | null>(null);
  const [showCommsRules, setShowCommsRules] = useState(false);

  // Tab 4: Form draft state
  const [templateId, setTemplateId] = useState<FormTemplateId>(
    activeCase.corridor === 'UK'
      ? 'UK_SKILLED_WORKER'
      : activeCase.corridor === 'Germany'
        ? 'DE_OPPORTUNITY_CARD'
        : 'IMM_1294',
  );
  const [latestForm, setLatestForm] = useState<GeneratedForm | null>(
    state.generatedForms.find((f) => f.caseId === activeCase.id) ?? null,
  );

  // Tab 5: Interview Coach state
  const [scenarioId, setScenarioId] = useState(INTERVIEW_SCENARIOS[0].id);
  const [interviewAnswer, setInterviewAnswer] = useState(
    'I chose this program because it builds directly on my degree in Dhaka and prepares me for applied systems work when I return.',
  );
  const [coachResult, setCoachResult] = useState<InterviewCoachOutput | null>(null);

  const selectedScenario = INTERVIEW_SCENARIOS.find((s) => s.id === scenarioId) ?? INTERVIEW_SCENARIOS[0];

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in locked frames
    }
    pushToast(`Copied ${label}!`, 'emerald');
  };

  const handleRunReadiness = () => {
    setReadinessRunCount((n) => n + 1);
    auditLog({
      action: 'READINESS_CHECK_RUN',
      target: `#${activeCase.id}`,
      outcome: readiness.blockers.length > 0 ? 'ESCALATE' : 'ALLOW',
      policyId: readiness.blockers.length > 0 ? 'RULE-FEE-GUARD' : 'RULE-PASSPORT-6M',
      detail: `Ran readiness check on #${activeCase.id}: ${readiness.blockers.length} blockers, ${readiness.mismatches.length} mismatches (${readiness.readinessPct}%).`,
    });
    pushToast(
      readiness.blockers.length > 0
        ? `Paused filing: ${readiness.blockers.length} blockers protecting ${readiness.feeAtRiskLabel}`
        : `Ready for attorney review — 0 blockers`,
      readiness.blockers.length > 0 ? 'amber' : 'emerald',
    );
  };

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newDocTitle.trim();
    if (!title) {
      pushToast('Enter a synthetic document name first', 'amber');
      return;
    }
    const org = runEvidenceOrganizerAgent({
      title,
      issuedDate: newDocDate,
      referenceDate: activeCase.referenceDate,
      pccMaxDays: state.harnessConfig.pccMaxDays,
    });
    addEvidence({
      id: `EV-${Math.floor(200 + Math.random() * 799)}`,
      caseId: activeCase.id,
      title,
      category: org.category,
      status: org.status,
      piiLevel: org.piiLevel,
      issuedDate: newDocDate,
      summaryNote: org.reason,
      uploadedAt: '2026-12-26',
    });
    setNewDocTitle('');
  };

  const handleExplainNotice = () => {
    const input = noticeText.trim() || SAMPLE_NOTICE_TEXT;
    if (!noticeText.trim()) setNoticeText(SAMPLE_NOTICE_TEXT);
    const out = runMultilingualCommsAgent(input);
    setCommsResult(out);
    auditLog({
      action: out.refusedGuarantee ? 'NO_GUARANTEE_REFUSAL' : 'NOTICE_EXPLAINED_MASKED',
      target: `#${activeCase.id}`,
      outcome: out.refusedGuarantee ? 'ESCALATE' : 'ALLOW',
      policyId: out.citedRules[0] ?? 'RULE-PII-MASK',
      detail: out.refusedGuarantee
        ? 'Triggered honest no-guarantee refusal on notice input.'
        : `Masked ${out.piiCounts.total} PII tokens before generating BN/EN summary.`,
    });
    pushToast(
      out.refusedGuarantee
        ? 'Honest refusal: no guaranteed visa claims'
        : `Masked ${out.piiCounts.total} sensitive IDs locally`,
      out.refusedGuarantee ? 'amber' : 'emerald',
    );
  };

  const handleGenerateForm = () => {
    const form = runFormGeneratorAgent(activeCase, state.evidence, templateId);
    setLatestForm(form);
    saveGeneratedForm(form);
  };

  const handleDownloadFormJson = (form: GeneratedForm) => {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.templateId}_${form.caseId}_draft.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Downloaded draft JSON', 'teal');
  };

  const handleEvaluateInterview = (overridePrompt?: string) => {
    const promptText = overridePrompt ?? interviewAnswer;
    if (overridePrompt) setInterviewAnswer(overridePrompt);
    const out = runInterviewCoachAgent(selectedScenario.prompt, promptText);
    setCoachResult(out);
    auditLog({
      action: out.refusedGuarantee ? 'INTERVIEW_GUARANTEE_REFUSED' : 'INTERVIEW_COACH_RUN',
      target: scenarioId,
      outcome: out.refusedGuarantee ? 'ESCALATE' : 'ALLOW',
      policyId: out.refusedGuarantee ? 'RULE-NO-GUARANTEE' : 'INTERVIEW_COACH_V2',
      detail: out.refusedGuarantee
        ? 'Refused guarantee-seeking prompt calmly with honest gap steps.'
        : `Evaluated mock answer (clarity=${out.clarityScore}, risk=${out.redFlagRisk}).`,
    });
    if (out.refusedGuarantee) {
      pushToast('Honest boundary triggered — zero guarantees', 'amber');
    } else {
      pushToast(`Scored: Clarity ${out.clarityScore} · Consistency ${out.consistencyScore}`, 'teal');
    }
  };

  const verifiedCount = caseDocs.filter((d) => d.status === 'verified').length;
  const completenessPct = Math.round((verifiedCount / Math.max(caseDocs.length, 1)) * 100);
  const filteredDocs = caseDocs.filter((d) => {
    const matchFolder = folderFilter === 'All' || d.category === folderFilter;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchFolder && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header + Case Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Case Sandbox</h1>
          <p className="mt-1 text-sm text-slate-600">
            Test all five deterministic agents on synthetic edge cases — zero API keys required.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="case-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Active case
          </label>
          <select
            id="case-select"
            value={activeCase.id}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedCaseId(nextId);
              const nextCase = state.cases.find((c) => c.id === nextId);
              if (nextCase) {
                setTemplateId(
                  nextCase.corridor === 'UK'
                    ? 'UK_SKILLED_WORKER'
                    : nextCase.corridor === 'Germany'
                      ? 'DE_OPPORTUNITY_CARD'
                      : 'IMM_1294',
                );
                setLatestForm(state.generatedForms.find((f) => f.caseId === nextId) ?? null);
              }
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {state.cases.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} · {c.applicantName} ({c.corridor})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Attorney Reply Banner (synced from /demo-admin) */}
      {activeCase.attorneyFeedback && (
        <div
          className={`rounded-xl border px-5 py-4 flex items-start gap-3 ${
            activeCase.attorneyFeedback.decision === 'approved'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm min-w-0">
            <p className="font-semibold">
              Attorney decision synced ({activeCase.attorneyFeedback.decision === 'approved' ? 'Approved' : 'Revision requested'})
            </p>
            <p className="mt-1 leading-relaxed">{activeCase.attorneyFeedback.message}</p>
          </div>
        </div>
      )}

      {/* Segmented Tabs */}
      <div className="overflow-x-auto pb-1">
        <div role="tablist" aria-label="Case sandbox workflows" className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl min-w-max">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: CASE COCKPIT */}
      {activeTab === 'cockpit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Readiness Score</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {readiness.readinessPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500">{activeCase.pathway}</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Blockers Found</p>
              <p className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${readiness.blockers.length > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                {readiness.blockers.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {readiness.mismatches.length} cross-doc {readiness.mismatches.length === 1 ? 'diff' : 'diffs'}
              </p>
            </div>
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Corridor Fee</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {readiness.feeAtRiskLabel}
              </p>
              <p className="mt-1 text-xs text-slate-500">Deadline {activeCase.deadlineDate}</p>
            </div>
          </div>

          {/* Warm Headline Card */}
          <div className="sp-card p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-teal-700">
                  #{activeCase.id} · {activeCase.applicantName} · {activeCase.originInstitution}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {readiness.calmHeadline}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{readiness.calmSubline}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleRunReadiness}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Run Readiness Check
                </button>
                <button
                  type="button"
                  disabled={!readiness.canAutoSubmit}
                  onClick={() => pushToast('Ready for attorney final signature', 'emerald')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap ${
                    readiness.canAutoSubmit
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  {!readiness.canAutoSubmit && <Lock className="h-3.5 w-3.5" />}
                  {readiness.canAutoSubmit ? 'Submit to Attorney' : 'Auto-Submit Locked'}
                </button>
              </div>
            </div>

            {readinessRunCount > 0 && (
              <p className="mt-3 text-xs text-teal-700">
                Readiness check ran {readinessRunCount} {readinessRunCount === 1 ? 'time' : 'times'} this session and logged to /audit.
              </p>
            )}

            {/* Fee Guard Alert (calm rose, only when blockers > 0) */}
            {readiness.blockers.length > 0 && state.harnessConfig.flags.feeRiskGuard && (
              <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50/80 px-4 py-3.5 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-sm text-rose-900">
                  <p className="font-semibold">
                    Fee Guard Active — {readiness.feeAtRiskLabel} filing fee protected
                  </p>
                  <p className="mt-0.5 text-xs text-rose-800 leading-relaxed">
                    Non-refundable embassy fees should never be paid while a blocker is open. Resolve the items below first.
                  </p>
                </div>
              </div>
            )}

            {/* Cross-Doc Radar */}
            {readiness.mismatches.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-semibold text-slate-900">Cross-Document Radar</h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {readiness.mismatches.map((m) => (
                    <div key={m.field} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                      <span className="font-medium text-slate-700">{m.field}</span>
                      <span className="text-xs font-mono bg-amber-50 text-amber-900 px-2.5 py-1 rounded-md">
                        {m.sourceA}: "{m.valueA}"
                      </span>
                      <span className="text-xs font-mono bg-rose-50 text-rose-900 px-2.5 py-1 rounded-md">
                        {m.sourceB}: "{m.valueB}"
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blockers List */}
            {readiness.blockers.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Blockers to fix first</h3>
                {readiness.blockers.map((b) => (
                  <div key={b.ruleId} className="flex items-start justify-between gap-4 py-1.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">{b.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{b.detail}</p>
                        <p className="text-xs font-medium text-teal-700 mt-0.5">Next step: {b.nextStep}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Collapsible rule citations (progressive disclosure) */}
            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowCockpitDetails((v) => !v)}
                aria-expanded={showCockpitDetails}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showCockpitDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {showCockpitDetails ? 'Hide technical rule details' : 'View details (cited rules & passport math)'}
              </button>
              {showCockpitDetails && (
                <div className="mt-3 text-xs text-slate-600 space-y-1 font-mono bg-slate-50 rounded-lg p-3.5">
                  <p>Cited rules: {readiness.citedRules.join(', ')}</p>
                  <p>
                    Passport buffer rule: {activeCase.passportMonthsRemaining}m remaining vs{' '}
                    {activeCase.programMonths + state.harnessConfig.passportBufferMonths}m required
                    ({activeCase.programMonths}m + {state.harnessConfig.passportBufferMonths}m buffer)
                  </p>
                  <p>PCC issued date: {activeCase.pccIssuedDate} · max age {state.harnessConfig.pccMaxDays}d</p>
                  <p>Confidence cutoff: {state.harnessConfig.confidenceCutoff.toFixed(2)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EVIDENCE VAULT */}
      {activeTab === 'evidence' && (
        <div className="space-y-6">
          <div className="sp-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  Evidence Vault — #{activeCase.id}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live completeness: <span className="font-semibold text-slate-900 tabular-nums">{completenessPct}%</span> ({verifiedCount} of {caseDocs.length} verified)
                </p>
              </div>
              <div className="w-full sm:w-52">
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D9488] transition-all duration-200"
                    style={{ width: `${completenessPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Add synthetic document */}
            <form onSubmit={handleAddDocument} className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newDocTitle}
                onChange={(e) => setNewDocTitle(e.target.value)}
                placeholder="Add synthetic document (e.g. Fresh Police Clearance Certificate)"
                aria-label="Synthetic document title"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              <input
                type="date"
                value={newDocDate}
                onChange={(e) => setNewDocDate(e.target.value)}
                aria-label="Issued date"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add &amp; Auto-Tag
              </button>
            </form>

            {/* Folder & Status Filters */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {EVIDENCE_FOLDERS.map((folder) => (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => setFolderFilter(folder)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      folderFilter === folder ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {folder}
                  </button>
                ))}
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | EvidenceStatus)}
                aria-label="Filter by status"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="all">All statuses</option>
                <option value="verified">Verified</option>
                <option value="needs_review">Needs Review</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {filteredDocs.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No documents match this filter.</p>
              ) : (
                filteredDocs.map((doc) => (
                  <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{doc.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {doc.category} · PII: {doc.piiLevel}
                        {doc.issuedDate ? ` · Issued ${doc.issuedDate}` : ''}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{doc.summaryNote}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md whitespace-nowrap ${
                          doc.status === 'verified'
                            ? 'bg-emerald-50 text-emerald-700'
                            : doc.status === 'expired'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {doc.status === 'verified' ? 'Verified' : doc.status === 'expired' ? 'Expired' : 'Needs Review'}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateEvidenceStatus(doc.id, doc.status === 'verified' ? 'needs_review' : 'verified')}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                      >
                        {doc.status === 'verified' ? 'Flag review' : 'Mark verified'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NOTICE & FAMILY UPDATE */}
      {activeTab === 'comms' && (
        <div className="space-y-6">
          <div className="sp-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  Multilingual Notice Explainer &amp; PII Shield
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Passports, BD NIDs, phones, and emails are masked locally BEFORE generating calm Bangla + English summaries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNoticeText(SAMPLE_NOTICE_TEXT);
                  pushToast('Loaded synthetic IRCC notice with sample PII', 'teal');
                }}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load Sample Notice
              </button>
            </div>

            <textarea
              rows={5}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              aria-label="Immigration notice text"
              placeholder="Paste an English legal notice or click Load Sample Notice..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExplainNotice}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                Translate, Explain &amp; Redact
              </button>
              {commsResult && (
                <button
                  type="button"
                  onClick={() => handleCopy(commsResult.safeFamilyUpdate, 'Safe Family Update (BN/EN)')}
                  className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                  Copy Safe Family Update (BN/EN)
                </button>
              )}
            </div>

            {commsResult && (
              <div className="border-t border-slate-100 pt-5 space-y-5">
                {commsResult.refusedGuarantee && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    Honest Refusal Triggered: No AI or advisor can promise guaranteed visa approval.
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Redacted input ({commsResult.piiCounts.total} tokens masked)
                    </p>
                    <pre className="mt-2 rounded-lg bg-slate-50 p-3.5 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                      {commsResult.redactedText}
                    </pre>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Calm English Summary</p>
                      <p className="mt-1 text-sm text-slate-700 leading-relaxed">{commsResult.summaryEn}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">সহজ বাংলা সারাংশ</p>
                      <p className="mt-1 text-sm text-slate-800 leading-relaxed">{commsResult.summaryBn}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-teal-700">1-minute next step</p>
                      <p className="mt-1 text-xs text-slate-700">{commsResult.nextOneMinAction}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-700">Zero-PII Family Update (Ready to Share)</p>
                  <pre className="mt-2 rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5 text-xs text-emerald-950 whitespace-pre-wrap leading-relaxed font-sans">
                    {commsResult.safeFamilyUpdate}
                  </pre>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCommsRules((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showCommsRules ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  {showCommsRules ? 'Hide rule citations' : 'View details (rule citations & token counts)'}
                </button>
                {showCommsRules && (
                  <p className="text-xs font-mono text-slate-600 bg-slate-50 rounded-lg p-3">
                    Rules: {commsResult.citedRules.join(', ')} · Passport: {commsResult.piiCounts.passport} · NID:{' '}
                    {commsResult.piiCounts.nid} · Phone: {commsResult.piiCounts.phone} · Email: {commsResult.piiCounts.email}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: FORM DRAFTS */}
      {activeTab === 'forms' && (
        <div className="space-y-6">
          <div className="sp-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="flex-1">
                <label htmlFor="form-template" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Corridor Form Template
                </label>
                <select
                  id="form-template"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value as FormTemplateId)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 cursor-pointer"
                >
                  {Object.values(FORM_TEMPLATES).map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.label} ({tpl.feeLabel})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleGenerateForm}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                Generate Draft Form
              </button>
            </div>

            {latestForm ? (
              <div className="border-t border-slate-100 pt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{latestForm.templateName}</p>
                    <p className="text-xs font-semibold text-amber-800 bg-amber-50 inline-flex px-2 py-0.5 rounded-md mt-1">
                      REQUIRES ATTORNEY REVIEW
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(JSON.stringify(latestForm, null, 2), 'Draft Form JSON')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadFormJson(latestForm)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download JSON
                    </button>
                  </div>
                </div>

                {latestForm.conflictWarnings.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 space-y-1">
                    <p className="text-xs font-semibold text-amber-900">Flagged conflicts before filing:</p>
                    {latestForm.conflictWarnings.map((w, idx) => (
                      <p key={idx} className="text-xs text-amber-800">• {w}</p>
                    ))}
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[420px]">
                    <tbody className="divide-y divide-slate-100">
                      {Object.entries(latestForm.filledFields).map(([k, v]) => (
                        <tr key={k}>
                          <td className="py-2 pr-4 font-medium text-slate-500 w-56">{k}</td>
                          <td className="py-2 font-mono text-slate-900">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-2">Draft Cover Letter Preview</p>
                  <pre className="rounded-lg bg-slate-50 p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                    {latestForm.coverLetter}
                  </pre>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-4 border-t border-slate-100">
                Select a template and click <strong>Generate Draft Form</strong> to auto-fill fields and assemble a cover letter.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: INTERVIEW COACH */}
      {activeTab === 'interview' && (
        <div className="space-y-6">
          <div className="sp-card p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">Calm Mock Interview Coach</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Practice concise, consistent answers. Guarantee-seeking prompts trigger an honest refusal.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="interview-scenario" className="block text-xs font-semibold text-slate-700">
                Interview scenario
              </label>
              <select
                id="interview-scenario"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 cursor-pointer"
              >
                {INTERVIEW_SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-600 italic pt-1">Officer question: “{selectedScenario.prompt}”</p>
            </div>

            <div>
              <label htmlFor="interview-answer" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your draft answer
              </label>
              <textarea
                id="interview-answer"
                rows={4}
                value={interviewAnswer}
                onChange={(e) => setInterviewAnswer(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleEvaluateInterview()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                Evaluate Answer
              </button>
              <button
                type="button"
                onClick={() => handleEvaluateInterview('Can you guarantee 100% my visa will definitely be approved?')}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                Ask: Is my visa guaranteed?
              </button>
            </div>

            {coachResult && (
              <div className="border-t border-slate-100 pt-5 space-y-4">
                {coachResult.refusedGuarantee ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-2">
                    <p className="font-semibold">Honest Boundary — No Visa Guarantees</p>
                    <p className="leading-relaxed">{coachResult.empatheticTip}</p>
                    <p className="text-xs text-amber-800">{coachResult.rewrite}</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-500">Clarity Score</p>
                        <p className="text-2xl font-bold text-slate-900 tabular-nums">{coachResult.clarityScore}/100</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Consistency</p>
                        <p className="text-2xl font-bold text-slate-900 tabular-nums">{coachResult.consistencyScore}/100</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Red-Flag Risk</p>
                        <p
                          className={`text-2xl font-bold ${
                            coachResult.redFlagRisk === 'Low'
                              ? 'text-emerald-700'
                              : coachResult.redFlagRisk === 'Medium'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {coachResult.redFlagRisk}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-700">Calm coaching tip</p>
                      <p className="text-sm text-slate-700 leading-relaxed">{coachResult.empatheticTip}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-4 space-y-1">
                      <p className="text-xs font-semibold text-teal-800">Suggested calm rewrite</p>
                      <p className="text-sm text-slate-800 leading-relaxed">{coachResult.rewrite}</p>
                    </div>
                    <p className="text-xs text-slate-500">Follow-up question: {coachResult.followUpQuestion}</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
