import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runEightCaseEvalLoop } from '../services/aiEngine';

export function ArchitecturePage() {
  const { state, setEvalResults } = useApp();

  const handleRunEval = () => {
    const out = runEightCaseEvalLoop(state.harnessConfig);
    setEvalResults(out);
  };

  const results = state.lastEvalResults;
  const passedCount = results.filter((r) => r.passed).length;
  const passRate = results.length > 0 ? Math.round((passedCount / results.length) * 100) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Architecture &amp; Eval Suite</h1>
        <p className="mt-1 text-sm text-slate-600">
          Rules-first workflow harness designed for deterministic safety today and seamless server-side adapter swap in production.
        </p>
      </div>

      {/* Crisp inline SVG Architecture Diagram */}
      <section className="sp-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">System Flow (Sandbox Mode)</h2>
          <span className="text-xs text-slate-500">Zero external API required · Browser-local execution</span>
        </div>

        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 880 175"
            className="w-full min-w-[680px] h-auto"
            role="img"
            aria-label="SettlePath AI architecture flow diagram"
          >
            <defs>
              <marker id="sp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
              </marker>
            </defs>

            {/* Box 1 */}
            <rect x="12" y="34" width="142" height="86" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
            <text x="83" y="64" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">1. Client / Ops UI</text>
            <text x="83" y="83" textAnchor="middle" fill="#475569" fontSize="10">5 Role Workspaces</text>
            <text x="83" y="99" textAnchor="middle" fill="#64748B" fontSize="9.5">Intake · Docs · Notices</text>

            <line x1="154" y1="77" x2="188" y2="77" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#sp-arrow)" />

            {/* Box 2 */}
            <rect x="190" y="34" width="150" height="86" rx="10" fill="#F0FDFA" stroke="#0D9488" strokeWidth="1.3" />
            <text x="265" y="64" textAnchor="middle" fill="#115E59" fontSize="12" fontWeight="700">2. Guardrail Layer</text>
            <text x="265" y="83" textAnchor="middle" fill="#0F766E" fontSize="10">PII Regex Mask First</text>
            <text x="265" y="99" textAnchor="middle" fill="#0F766E" fontSize="9.5">RBAC · No-Guarantee</text>

            <line x1="340" y1="77" x2="374" y2="77" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#sp-arrow)" />

            {/* Box 3 */}
            <rect x="376" y="34" width="160" height="86" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <text x="456" y="64" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">3. 5 Pure Agents</text>
            <text x="456" y="83" textAnchor="middle" fill="#475569" fontSize="10">Rules + Date/Diff Math</text>
            <text x="456" y="99" textAnchor="middle" fill="#64748B" fontSize="9.5">src/services/aiEngine.ts</text>

            <line x1="536" y1="77" x2="570" y2="77" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#sp-arrow)" />

            {/* Box 4 */}
            <rect x="572" y="34" width="140" height="86" rx="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="642" y="64" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">4. HITL Gate</text>
            <text x="642" y="83" textAnchor="middle" fill="#B45309" fontSize="10">Cutoff &lt; {state.harnessConfig.confidenceCutoff.toFixed(2)}</text>
            <text x="642" y="99" textAnchor="middle" fill="#B45309" fontSize="9.5">Attorney Sign-Off</text>

            <line x1="712" y1="77" x2="746" y2="77" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#sp-arrow)" />

            {/* Box 5 */}
            <rect x="748" y="34" width="120" height="86" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
            <text x="808" y="64" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="700">5. Audit Chain</text>
            <text x="808" y="83" textAnchor="middle" fill="#047857" fontSize="10">Hash-Chained Log</text>
            <text x="808" y="99" textAnchor="middle" fill="#047857" fontSize="9.5">{state.auditEvents.length} local events</text>

            {/* Footer caption */}
            <text x="440" y="152" textAnchor="middle" fill="#64748B" fontSize="10">
              Production adapter swap: replace pure agent body with server-side Gemini + Postgres/Object Store behind /api/* while keeping all guardrails &amp; HITL gates intact.
            </text>
          </svg>
        </div>
      </section>

      {/* 4-Pillar Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Rules-First Cost Control', desc: 'Deterministic date, buffer, and regex checks keep gross margin ~78–82% with minimal LLM spend.' },
          { title: 'Privacy Before Prompts', desc: 'Raw passports, BD NIDs, phones, and emails are redacted strictly before any summary step.' },
          { title: 'Mandatory Human Gate', desc: 'Low-confidence items and draft forms lock until a licensed attorney reviews and replies.' },
          { title: 'Production Swap Ready', desc: 'UI consumes typed agent contracts — swap local sandbox for server routes without refactoring views.' },
        ].map((p) => (
          <div key={p.title} className="sp-card p-5">
            <h3 className="text-sm font-semibold text-slate-900">{p.title}</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* Live 8-Case Eval Loop Runner */}
      <section className="sp-card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Automated 8-Case Eval Loop</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Executes live assertions against your current thresholds (cutoff={state.harnessConfig.confidenceCutoff.toFixed(2)}, buffer={state.harnessConfig.passportBufferMonths}m).
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {passRate !== null && (
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-md tabular-nums ${
                  passRate === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {passedCount}/{results.length} ({passRate}%)
              </span>
            )}
            <button
              type="button"
              onClick={handleRunEval}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Run 8-Case Eval Loop
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            Click <strong>Run 8-Case Eval Loop</strong> to execute all 8 deterministic assertions and record the result in /audit.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-5 font-medium">ID</th>
                  <th className="py-2.5 px-4 font-medium">Test Case</th>
                  <th className="py-2.5 px-4 font-medium">Observed Result</th>
                  <th className="py-2.5 px-4 font-medium text-right">Latency</th>
                  <th className="py-2.5 px-5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-mono text-xs text-slate-500">{r.id}</td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-slate-900">{r.name}</p>
                      <p className="text-[11px] text-slate-500">{r.category} · Expected: {r.expected}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">{r.actual}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-500">
                      {r.latencyMs.toFixed(2)} ms
                    </td>
                    <td className="py-3 px-5 text-right">
                      {r.passed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                          <XCircle className="h-3.5 w-3.5" />
                          FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
