import { useState } from 'react';
import { CheckCircle2, Lock, MessageSquareReply, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ATTORNEY_QUICK_REPLIES } from '../data/seedData';
import { canAccess } from '../services/aiEngine';

export function DemoAdminPage() {
  const { state, decideHITL, pushToast } = useApp();
  const [selectedId, setSelectedId] = useState<string>(state.hitlQueue[0]?.id ?? '');
  const [replyText, setReplyText] = useState<string>(ATTORNEY_QUICK_REPLIES[0].text);

  const selected = state.hitlQueue.find((h) => h.id === selectedId) ?? state.hitlQueue[0];
  const pendingCount = state.hitlQueue.filter((h) => h.status === 'pending').length;
  const approvedCount = state.hitlQueue.filter((h) => h.status === 'approved').length;
  const revisionCount = state.hitlQueue.filter((h) => h.status === 'revision_requested').length;

  const access = canAccess(state.activeRole, 'hitl_queue');

  const handleDecision = (decision: 'approved' | 'revision_requested') => {
    if (!selected) return;
    if (!replyText.trim()) {
      pushToast('Add a short client reply note before submitting', 'amber');
      return;
    }
    decideHITL(selected.id, decision, replyText.trim());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Attorney HITL Review Console</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review escalated low-confidence items below your {state.harnessConfig.confidenceCutoff.toFixed(2)} cutoff and reply warmly in Bangla or English.
          </p>
        </div>
        <Link to="/demo-user?tab=cockpit" className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap">
          Check client feedback banner →
        </Link>
      </div>

      {!access.allowed && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Viewing in read-only evaluator preview as <strong>{state.activeRole}</strong>. Switch to Attorney in the top header for full sign-off authority.
          </span>
        </div>
      )}

      {/* Live KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Pending Review</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{pendingCount}</p>
          <p className="mt-1 text-xs text-slate-500">Paused before filing</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Approved</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">{approvedCount}</p>
          <p className="mt-1 text-xs text-slate-500">Cleared for next step</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Revision Requested</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-amber-700 tabular-nums">{revisionCount}</p>
          <p className="mt-1 text-xs text-slate-500">Client notified in cockpit</p>
        </div>
      </div>

      {/* Focused 2-column Console: Ticket List left, Review Card right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 sp-card divide-y divide-slate-100 h-fit overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50/70 text-xs font-semibold text-slate-600">
            Escalated Items ({state.hitlQueue.length})
          </div>
          {state.hitlQueue.map((item) => {
            const active = selected?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  if (item.decisionNote) setReplyText(item.decisionNote);
                }}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                  active ? 'bg-teal-50/60' : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 leading-snug">{item.title}</p>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 ${
                      item.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.status === 'revision_requested'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {item.status === 'pending' ? 'Pending' : item.status === 'approved' ? 'Approved' : 'Revision'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {item.applicantName} · #{item.caseId} · {item.corridor} ·{' '}
                  <span className="font-mono tabular-nums">{item.confidence.toFixed(2)}</span>
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 sp-card p-6">
          {selected ? (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-medium text-teal-700">
                  {selected.id} · #{selected.caseId} · Confidence {selected.confidence.toFixed(2)}
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{selected.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{selected.reason}</p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-700">Flagged excerpt</p>
                <p className="mt-2 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-700 leading-relaxed font-mono">
                  {selected.flaggedSnippet}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Suggested attorney action: {selected.suggestedAction}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="hitl-reply" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <MessageSquareReply className="h-3.5 w-3.5 text-teal-700" />
                    Empathetic client reply (BN / EN)
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ATTORNEY_QUICK_REPLIES.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setReplyText(chip.text)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:border-teal-200 hover:text-teal-800 transition-colors cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <textarea
                  id="hitl-reply"
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
                  placeholder="Write a calm, actionable reply for the applicant..."
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDecision('approved')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Item
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('revision_requested')}
                    className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Request Revision
                  </button>
                </div>

                {selected.decisionNote && selected.decidedAt && (
                  <p className="pt-2 text-xs text-slate-500">
                    Last recorded decision ({selected.status}) by {selected.decidedBy} · logged to /audit.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No HITL items found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
