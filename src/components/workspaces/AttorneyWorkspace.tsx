import { ArrowRight, CheckCircle2, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { runCaseDeadlineAgent } from '../../services/aiEngine';
import { RoleContextStrip } from './RoleContextStrip';

export function AttorneyWorkspace() {
  const { state } = useApp();
  const pendingItems = state.hitlQueue.filter((h) => h.status === 'pending');
  const decidedCount = state.hitlQueue.filter((h) => h.status !== 'pending').length;
  const totalFeeProtected = state.cases.reduce((sum, c) => sum + (c.status !== 'approved' ? 1 : 0), 0);

  return (
    <div className="space-y-6">
      <RoleContextStrip role="attorney" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Pending HITL Queue</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {pendingItems.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Cutoff threshold {state.harnessConfig.confidenceCutoff.toFixed(2)}</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Sign-Offs Completed</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {decidedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Logged to chained audit trail</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Active Cases Monitored</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {state.cases.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{totalFeeProtected} held for legal review</p>
        </div>
      </div>

      {/* Focus Right Now: Attorney HITL Review */}
      <div className="sp-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 max-w-xl">
            <p className="text-xs font-medium text-emerald-700">Focus right now · Legal Review Queue</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {pendingItems.length > 0
                ? `${pendingItems.length} items need attorney sign-off`
                : 'Queue cleared — all escalated items reviewed'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {pendingItems[0]
                ? `Next up: ${pendingItems[0].title} (${pendingItems[0].applicantName}, confidence ${pendingItems[0].confidence.toFixed(2)}).`
                : 'Every escalated clause has a recorded attorney decision synced to the client cockpit.'}
            </p>
          </div>
          <Link
            to="/demo-admin"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0"
          >
            <Scale className="h-4 w-4" />
            Open HITL Console
          </Link>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4 divide-y divide-slate-100">
          {pendingItems.length === 0 ? (
            <div className="py-4 flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              No pending legal escalations right now.
            </div>
          ) : (
            pendingItems.map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {item.title}{' '}
                    <span className="text-xs font-normal text-slate-500">· #{item.caseId} ({item.corridor})</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.suggestedAction}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono tabular-nums text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                    {item.confidence.toFixed(2)} conf
                  </span>
                  <Link
                    to="/demo-admin"
                    className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Case Docket Table */}
      <div className="sp-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Active Case Docket</h3>
          <Link to="/audit" className="text-xs font-medium text-teal-700 hover:underline flex items-center gap-1">
            Audit trail <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-5 font-medium">Case</th>
                <th className="py-2.5 px-4 font-medium">Corridor</th>
                <th className="py-2.5 px-4 font-medium">Fee at Risk</th>
                <th className="py-2.5 px-4 font-medium text-right">Readiness</th>
                <th className="py-2.5 px-5 font-medium text-right">Blockers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.cases.map((c) => {
                const res = runCaseDeadlineAgent(c, state.evidence, state.harnessConfig);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <p className="font-medium text-slate-900">{c.applicantName}</p>
                      <p className="text-xs text-slate-500 font-mono">#{c.id}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{c.corridor}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">{c.filingFeeLabel}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {res.readinessPct}%
                    </td>
                    <td className="py-3 px-5 text-right">
                      {res.blockers.length > 0 ? (
                        <span className="inline-flex text-xs font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md tabular-nums">
                          {res.blockers.length} blocked
                        </span>
                      ) : res.mismatches.length > 0 ? (
                        <span className="inline-flex text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                          Date check
                        </span>
                      ) : (
                        <span className="inline-flex text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          Clear
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
