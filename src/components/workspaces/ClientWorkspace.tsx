import { ArrowRight, CheckCircle2, FileText, FolderOpen, MessageSquareText, Mic, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { runCaseDeadlineAgent } from '../../services/aiEngine';
import { RoleContextStrip } from './RoleContextStrip';

export function ClientWorkspace() {
  const { state } = useApp();
  const myCase = state.cases.find((c) => c.id === 'SP-2026-033') ?? state.cases[0];
  const myDocs = state.evidence.filter((e) => e.caseId === myCase.id);
  const verifiedDocs = myDocs.filter((e) => e.status === 'verified').length;
  const readiness = runCaseDeadlineAgent(myCase, state.evidence, state.harnessConfig);
  const completenessPct = Math.round((verifiedDocs / Math.max(myDocs.length, 1)) * 100);

  return (
    <div className="space-y-6">
      <RoleContextStrip role="client" />

      {myCase.attorneyFeedback && (
        <div
          className={`rounded-xl border px-5 py-4 flex items-start gap-3 ${
            myCase.attorneyFeedback.decision === 'approved'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">
              Latest update from your attorney ({myCase.attorneyFeedback.decision === 'approved' ? 'Approved' : 'Revision requested'})
            </p>
            <p className="mt-1 leading-relaxed">{myCase.attorneyFeedback.message}</p>
          </div>
        </div>
      )}

      {/* KPI row — max 3 data points each */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Case Readiness</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {readiness.readinessPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">{readiness.blockers.length} blockers paused filing</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Documents Verified</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {verifiedDocs} / {myDocs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{completenessPct}% vault completeness</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Fee Protected</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-rose-700 tabular-nums">
            {myCase.filingFeeLabel}
          </p>
          <p className="mt-1 text-xs text-slate-500">Target deadline {myCase.deadlineDate}</p>
        </div>
      </div>

      {/* Focus Right Now panel */}
      <div className="sp-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 max-w-xl">
            <p className="text-xs font-medium text-teal-700">Focus right now · #{myCase.id}</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {readiness.calmHeadline}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{readiness.calmSubline}</p>
          </div>
          <Link
            to="/demo-user?tab=cockpit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0"
          >
            Open Case Cockpit
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5 space-y-3">
          {readiness.blockers.map((b) => (
            <div key={b.ruleId} className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5 min-w-0">
                <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{b.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{b.nextStep}</p>
                </div>
              </div>
              <span className="text-xs font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                Blocker
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Personal self-service steps */}
      <div className="sp-card divide-y divide-slate-100">
        {[
          {
            icon: FolderOpen,
            title: 'Evidence Vault',
            desc: 'Tag synthetic documents across Identity, Academic, Financial, and Police/Medical folders.',
            to: '/demo-user?tab=evidence',
            cta: 'Manage vault',
          },
          {
            icon: MessageSquareText,
            title: 'Notice Explainer & Safe Family Update',
            desc: 'Mask passport/NID/phone locally and generate a calm Bangla + English update for parents.',
            to: '/demo-user?tab=comms',
            cta: 'Explain notice',
          },
          {
            icon: FileText,
            title: 'Draft Form & Cover Letter',
            desc: 'Assemble IMM 1294, UK Skilled Worker, or Germany Opportunity Card drafts for review.',
            to: '/demo-user?tab=forms',
            cta: 'Build draft',
          },
          {
            icon: Mic,
            title: 'Calm Interview Coach',
            desc: 'Practice clear answers with honest feedback and zero false visa promises.',
            to: '/demo-user?tab=interview',
            cta: 'Practice now',
          },
        ].map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/70 transition-colors"
          >
            <div className="flex items-start gap-3 min-w-0">
              <item.icon className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
            <span className="text-xs font-medium text-teal-700 whitespace-nowrap shrink-0 flex items-center gap-1">
              {item.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
