import { ArrowRight, CheckCircle2, Play, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { runEightCaseEvalLoop, verifyAuditChain } from '../../services/aiEngine';
import { RoleContextStrip } from './RoleContextStrip';

export function AdminWorkspace() {
  const { state, setEvalResults } = useApp();
  const flags = Object.values(state.harnessConfig.flags);
  const enabledFlags = flags.filter(Boolean).length;
  const chainCheck = verifyAuditChain(state.auditEvents);
  const passedEvalCount = state.lastEvalResults.filter((r) => r.passed).length;

  const handleQuickEval = () => {
    const out = runEightCaseEvalLoop(state.harnessConfig);
    setEvalResults(out);
  };

  return (
    <div className="space-y-6">
      <RoleContextStrip role="admin" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Confidence Cutoff</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {state.harnessConfig.confidenceCutoff.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Items below escalate to HITL</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Passport Buffer</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {state.harnessConfig.passportBufferMonths}m
          </p>
          <p className="mt-1 text-xs text-slate-500">Added beyond program length</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Active Safety Flags</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {enabledFlags} / {flags.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">PII shield, fee guard, HITL</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Audit Hash Chain</p>
          <p className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${chainCheck.valid ? 'text-emerald-700' : 'text-rose-700'}`}>
            {chainCheck.valid ? 'VALID' : 'BROKEN'}
          </p>
          <p className="mt-1 text-xs text-slate-500">{chainCheck.checkedCount} chained events</p>
        </div>
      </div>

      {/* Focus Right Now: Governance & Eval */}
      <div className="sp-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-slate-600">Focus right now · Safety & Controls</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {state.lastEvalResults.length > 0
                ? `Latest eval run: ${passedEvalCount}/${state.lastEvalResults.length} deterministic checks passed`
                : 'Run the 8-case verification suite against active thresholds'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Changes to the confidence cutoff or passport buffer immediately alter case blocking, HITL routing, and automated eval assertions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleQuickEval}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Run 8-Case Eval
            </button>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Controls
            </Link>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 divide-y divide-slate-100">
          {[
            { label: 'Controls & Thresholds', desc: 'Adjust confidence slider (0.50–0.95), passport buffer, and feature flags.', to: '/admin' },
            { label: 'Architecture & Eval Suite', desc: 'Inspect inline system flow, adapter notes, and all 8 assertion latencies.', to: '/architecture' },
            { label: 'Hash-Chained Audit Log', desc: 'Verify chain integrity and export CSV records.', to: '/audit' },
            { label: 'Data Dictionary & Exports', desc: 'Review PII sensitivity classifications and download synthetic datasets.', to: '/data' },
          ].map((row) => (
            <Link
              key={row.label}
              to={row.to}
              className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{row.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{row.desc}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
