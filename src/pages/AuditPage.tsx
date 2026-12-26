import { useState } from 'react';
import { CheckCircle2, Download, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { verifyAuditChain } from '../services/aiEngine';
import type { AuditEvent } from '../types';

export function AuditPage() {
  const { state, pushToast } = useApp();
  const [outcomeFilter, setOutcomeFilter] = useState<'ALL' | AuditEvent['outcome']>('ALL');
  const [search, setSearch] = useState('');
  const [chainStatus, setChainStatus] = useState<{ valid: boolean; brokenAtId?: string; checkedCount: number } | null>(null);

  const handleVerify = () => {
    const result = verifyAuditChain(state.auditEvents);
    setChainStatus(result);
    pushToast(
      result.valid ? `Chain VALID — ${result.checkedCount} events verified` : `Chain broken at ${result.brokenAtId}`,
      result.valid ? 'emerald' : 'rose',
    );
  };

  const handleExportCsv = () => {
    const header = 'id,timestamp,actorRole,action,target,outcome,policyId,prevHash,currHash,detail\n';
    const rows = state.auditEvents
      .map(
        (ev) =>
          `${ev.id},${ev.timestamp},${ev.actorRole},${ev.action},"${ev.target}",${ev.outcome},${ev.policyId ?? ''},${ev.prevHash},${ev.currHash},"${ev.detail.replace(/"/g, '""')}"`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'settlepath_audit_chain.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported audit CSV', 'emerald');
  };

  const filtered = [...state.auditEvents]
    .reverse()
    .filter((ev) => {
      const matchesOutcome = outcomeFilter === 'ALL' || ev.outcome === outcomeFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ev.action.toLowerCase().includes(q) ||
        ev.target.toLowerCase().includes(q) ||
        ev.detail.toLowerCase().includes(q) ||
        ev.actorRole.toLowerCase().includes(q);
      return matchesOutcome && matchesQuery;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hash-Chained Audit Log</h1>
          <p className="mt-1 text-sm text-slate-600">
            Every role switch, readiness check, RBAC denial, HITL sign-off, config edit, and eval run appends a linked hash record.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleVerify}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0F766E] cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            Verify Chain Integrity
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {chainStatus && (
        <div
          className={`rounded-xl border px-5 py-3.5 flex items-center gap-2.5 text-sm font-medium ${
            chainStatus.valid
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {chainStatus.valid ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
          <span>
            {chainStatus.valid
              ? `VALID — All ${chainStatus.checkedCount} audit events pass prevHash → currHash verification.`
              : `INVALID — Hash mismatch detected at ${chainStatus.brokenAtId}.`}
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
          {(['ALL', 'ALLOW', 'DENY', 'ESCALATE', 'INFO'] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOutcomeFilter(o)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                outcomeFilter === o ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter action, role, or target..."
          aria-label="Filter audit events"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-900 sm:w-64 focus:border-teal-500 focus:outline-none"
        />
      </div>

      <div className="sp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4 font-medium">ID</th>
                <th className="py-2.5 px-3 font-medium">Role &amp; Action</th>
                <th className="py-2.5 px-3 font-medium">Detail</th>
                <th className="py-2.5 px-3 font-medium">Outcome</th>
                <th className="py-2.5 px-4 font-medium text-right">Hash Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 font-mono text-slate-500 align-top whitespace-nowrap">
                    <p className="font-semibold text-slate-800">{ev.id}</p>
                    <p className="text-[10px]">{ev.timestamp.slice(0, 10)}</p>
                  </td>
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <p className="font-semibold text-slate-900">{ev.action}</p>
                    <p className="text-[11px] text-slate-500 capitalize">
                      {ev.actorRole} · {ev.target}
                    </p>
                  </td>
                  <td className="py-3 px-3 align-top text-slate-600 max-w-sm leading-relaxed">{ev.detail}</td>
                  <td className="py-3 px-3 align-top">
                    <span
                      className={`inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                        ev.outcome === 'ALLOW'
                          ? 'bg-emerald-50 text-emerald-700'
                          : ev.outcome === 'DENY'
                            ? 'bg-rose-50 text-rose-700'
                            : ev.outcome === 'ESCALATE'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ev.outcome}
                    </span>
                  </td>
                  <td className="py-3 px-4 align-top text-right font-mono text-[10px] text-slate-500 whitespace-nowrap">
                    <p>curr: {ev.currHash.slice(0, 10)}</p>
                    <p className="text-slate-400">prev: {ev.prevHash.slice(0, 10)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
