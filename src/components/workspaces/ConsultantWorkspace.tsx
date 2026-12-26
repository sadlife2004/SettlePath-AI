import { ArrowRight, CalendarClock, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { daysBetween } from '../../services/aiEngine';
import { RoleContextStrip } from './RoleContextStrip';

export function ConsultantWorkspace() {
  const { state, setSelectedCaseId } = useApp();
  const sortedCases = [...state.cases].sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));
  const pendingReviewDocs = state.evidence.filter((e) => e.status === 'needs_review' || e.status === 'expired').length;
  const draftCount = state.generatedForms.length;

  return (
    <div className="space-y-6">
      <RoleContextStrip role="consultant" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Upcoming Deadlines</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {sortedCases.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Next due {sortedCases[0]?.deadlineDate}</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Docs to Tag / Renew</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-amber-700 tabular-nums">
            {pendingReviewDocs}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across {state.evidence.length} evidence items</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Draft Forms Prepared</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {draftCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Read-only on final attorney sign-off</p>
        </div>
      </div>

      {/* Focus Right Now: Intake Deadline Queue */}
      <div className="sp-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium text-sky-700">Focus right now · Operations Timeline</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Keep intake files moving before corridor deadlines
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Tag missing records and prepare draft forms cleanly. Final approval automatically locks for a licensed attorney.
            </p>
          </div>
          <Link
            to="/demo-user?tab=forms"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarClock className="h-4 w-4" />
            Prepare Draft Forms
          </Link>
        </div>

        <div className="mt-6 border-t border-slate-100 divide-y divide-slate-100">
          {sortedCases.map((c) => {
            const docs = state.evidence.filter((e) => e.caseId === c.id);
            const verified = docs.filter((e) => e.status === 'verified').length;
            const pct = Math.round((verified / Math.max(docs.length, 1)) * 100);
            const daysLeft = daysBetween('2026-12-26', c.deadlineDate);

            return (
              <div key={c.id} className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-slate-900">{c.applicantName}</span>
                    <span className="text-xs text-slate-500">· {c.corridor} · #{c.id}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{c.pathway}</p>
                  <div className="mt-2.5 max-w-xs">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 tabular-nums">
                      <span>Document completeness</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct >= 80 ? 'bg-emerald-500' : 'bg-sky-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right tabular-nums">
                    <p className="text-sm font-semibold text-slate-900">{daysLeft}d left</p>
                    <p className="text-xs text-slate-500">{c.deadlineDate}</p>
                  </div>
                  <Link
                    to="/demo-user?tab=evidence"
                    onClick={() => setSelectedCaseId(c.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Open vault
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explicit read-only boundary note */}
      <div className="sp-card p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Lock className="h-4 w-4 text-slate-500 shrink-0" />
          <p className="text-sm text-slate-600">
            Attorney HITL sign-off is read-only for consultants. Escalated items remain visible at{' '}
            <span className="font-medium text-slate-900">/demo-admin</span>.
          </p>
        </div>
        <Link to="/demo-admin" className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap shrink-0">
          View queue
        </Link>
      </div>
    </div>
  );
}
