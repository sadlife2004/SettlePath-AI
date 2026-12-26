import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FEATURE_CLAIMS } from '../data/seedData';

export function FeaturesPage() {
  const { state, toggleVerifiedFeature } = useApp();
  const verifiedCount = state.verifiedFeatures.length;
  const pct = Math.round((verifiedCount / FEATURE_CLAIMS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Feature Claims (F1–F10)</h1>
          <p className="mt-1 text-sm text-slate-600">
            Interactive verification checklist for evaluators. Every link jumps straight to the working flow.
          </p>
        </div>
        <div className="sp-card px-4 py-3 shrink-0 min-w-[200px]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums">
            <span>Verified progress</span>
            <span className="font-semibold text-teal-700">{verifiedCount} / {FEATURE_CLAIMS.length} Verified</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0D9488] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="sp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[780px]">
            <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-3 px-4 font-medium w-12">Done</th>
                <th className="py-3 px-3 font-medium w-16">ID</th>
                <th className="py-3 px-3 font-medium">Claim &amp; What to See</th>
                <th className="py-3 px-3 font-medium">Where &amp; Do</th>
                <th className="py-3 px-4 font-medium text-right w-28">Test</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FEATURE_CLAIMS.map((claim) => {
                const checked = state.verifiedFeatures.includes(claim.id);
                return (
                  <tr key={claim.id} className={checked ? 'bg-teal-50/25' : 'hover:bg-slate-50/60'}>
                    <td className="py-4 px-4 align-top">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        aria-label={`Mark ${claim.id} as verified`}
                        onClick={() => toggleVerifiedFeature(claim.id)}
                        className={`h-5 w-5 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#0D9488] border-[#0D9488] text-white'
                            : 'bg-white border-slate-300 hover:border-teal-500'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </button>
                    </td>
                    <td className="py-4 px-3 align-top font-mono text-xs font-semibold text-slate-700">
                      {claim.id}
                    </td>
                    <td className="py-4 px-3 align-top max-w-md">
                      <p className="font-semibold text-slate-900">{claim.title}</p>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        <span className="font-medium text-slate-700">See:</span> {claim.seeOutcome}
                      </p>
                    </td>
                    <td className="py-4 px-3 align-top max-w-xs">
                      <p className="font-mono text-[11px] text-teal-700">{claim.where}</p>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{claim.doAction}</p>
                    </td>
                    <td className="py-4 px-4 align-top text-right">
                      <Link
                        to={claim.to}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50 hover:border-teal-200 transition-colors whitespace-nowrap"
                      >
                        Test
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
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
