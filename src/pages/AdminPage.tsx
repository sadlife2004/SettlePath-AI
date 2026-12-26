import { Lock, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { canAccess } from '../services/aiEngine';
import type { FeatureFlags } from '../types';

const FLAG_LABELS: Array<{ key: keyof FeatureFlags; title: string; desc: string }> = [
  { key: 'piiAutoMask', title: 'Automatic PII Masking', desc: 'Redact passports, BD NIDs, phones, and emails prior to notice summaries.' },
  { key: 'autoEscalateLowConfidence', title: 'Low-Confidence HITL Escalation', desc: 'Route items below the confidence cutoff directly into Attorney Review.' },
  { key: 'feeRiskGuard', title: 'Corridor Fee-at-Risk Guard', desc: 'Pause auto-submission whenever a blocker puts non-refundable fees at risk.' },
  { key: 'banglaBilingualSummaries', title: 'Bangla + English Summaries', desc: 'Provide calm bilingual plain-language explanations for applicants and parents.' },
  { key: 'familyUpdateGenerator', title: 'Zero-PII Family Update', desc: 'Generate 3-line shareable summaries with zero sensitive document numbers.' },
  { key: 'interviewCoach', title: 'Calm Interview Coach', desc: 'Enable mock scoring, rewrites, and honest no-guarantee refusals.' },
];

export function AdminPage() {
  const { state, updateHarnessConfig, toggleFeatureFlag, resetDemoData, pushToast } = useApp();
  const access = canAccess(state.activeRole, 'admin_controls');

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Controls &amp; Harness Thresholds</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every change mutates live React state, affects readiness checks and eval assertions, and logs to /audit.
        </p>
      </div>

      {!access.allowed && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Viewing controls as <strong>{state.activeRole}</strong>. Switch to Admin in the header for governance context.
          </span>
        </div>
      )}

      {/* Confidence Cutoff */}
      <section className="sp-card p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">HITL Confidence Cutoff</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Items scored below this threshold pause in Attorney Review (Gift Deed is 0.64).
            </p>
          </div>
          <span className="text-2xl font-bold text-teal-700 font-mono tabular-nums">
            {state.harnessConfig.confidenceCutoff.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={0.5}
          max={0.95}
          step={0.01}
          value={state.harnessConfig.confidenceCutoff}
          aria-label="HITL confidence cutoff slider"
          onChange={(e) => updateHarnessConfig({ confidenceCutoff: Number(e.target.value) })}
          className="w-full accent-[#0D9488] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
          <span>0.50 (lenient)</span>
          <span>0.78 (default)</span>
          <span>0.95 (strict)</span>
        </div>
      </section>

      {/* Passport Buffer */}
      <section className="sp-card p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Passport Validity Buffer</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Minimum extra months required past program duration (RULE-PASSPORT-6M).
            </p>
          </div>
          <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {state.harnessConfig.passportBufferMonths}m
          </span>
        </div>
        <input
          type="range"
          min={3}
          max={12}
          step={1}
          value={state.harnessConfig.passportBufferMonths}
          aria-label="Passport buffer months slider"
          onChange={(e) => updateHarnessConfig({ passportBufferMonths: Number(e.target.value) })}
          className="w-full accent-[#0D9488] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
          <span>3 months</span>
          <span>6 months (default)</span>
          <span>12 months</span>
        </div>
      </section>

      {/* Feature Flags */}
      <section className="sp-card divide-y divide-slate-100">
        <div className="px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Safety Feature Flags</h2>
        </div>
        {FLAG_LABELS.map((flag) => {
          const enabled = state.harnessConfig.flags[flag.key];
          return (
            <div key={flag.key} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{flag.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{flag.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`Toggle ${flag.title}`}
                onClick={() => {
                  toggleFeatureFlag(flag.key);
                  pushToast(`${flag.title} turned ${enabled ? 'OFF' : 'ON'}`, 'teal');
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                  enabled ? 'bg-[#0D9488]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </section>

      <div className="sp-card p-5 flex items-center justify-between gap-4">
        <p className="text-xs text-slate-600">
          Restore default thresholds, seeded cases, evidence items, and initial hash chain.
        </p>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
