import { useState } from 'react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_NOTICE_TEXT } from '../data/seedData';
import { canAccess, redactPII } from '../services/aiEngine';
import type { RBACDecision, ResourceKey, Role } from '../types';

type SecurityTab = 'rbac' | 'pii' | 'charter';

export function SecurityPage() {
  const { auditLog, pushToast } = useApp();
  const [tab, setTab] = useState<SecurityTab>('rbac');
  const [probe, setProbe] = useState<{
    role: Role;
    resource: ResourceKey;
    decision: RBACDecision;
  } | null>(null);
  const [piiInput, setPiiInput] = useState(SAMPLE_NOTICE_TEXT);

  const runProbe = (role: Role, resource: ResourceKey) => {
    const decision = canAccess(role, resource);
    setProbe({ role, resource, decision });
    auditLog({
      actorRole: role,
      action: 'RBAC_SIMULATION',
      target: `#SP-2026-033 (${resource})`,
      outcome: decision.allowed ? 'ALLOW' : 'DENY',
      policyId: decision.policyId,
      detail: `${role} requested ${resource}: ${decision.statusCode} ${decision.policyId}.`,
    });
    pushToast(
      decision.allowed ? `200 ALLOWED (${role})` : `403 ACCESS BLOCKED (${role})`,
      decision.allowed ? 'emerald' : 'rose',
    );
  };

  const piiPreview = redactPII(piiInput);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Security, RBAC &amp; Responsible AI</h1>
        <p className="mt-1 text-sm text-slate-600">
          Centralized policy enforcement, local PII redaction before summarization, and transparent anti-bias rules.
        </p>
      </div>

      {/* Segmented Tabs */}
      <div className="overflow-x-auto pb-1">
        <div role="tablist" className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl min-w-max">
          {[
            { id: 'rbac' as SecurityTab, label: 'RBAC 403 vs 200 Simulator' },
            { id: 'pii' as SecurityTab, label: 'PII Redaction Playground' },
            { id: 'charter' as SecurityTab, label: 'OWASP & Responsible AI' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'rbac' && (
        <div className="sp-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Live RBAC Enforcement Simulator</h2>
            <p className="mt-1 text-sm text-slate-600">
              Every probe executes <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">canAccess(role, resource)</code> and appends to /audit.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => runProbe('recruiter', 'legal_case')}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <ShieldBan className="h-4 w-4" />
              Simulate Recruiter Requesting #SP-2026-033
            </button>
            <button
              type="button"
              onClick={() => runProbe('attorney', 'legal_case')}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Simulate Attorney Request
            </button>
            <button
              type="button"
              onClick={() => runProbe('recruiter', 'skill_profile')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Recruiter → Skill Profile
            </button>
            <button
              type="button"
              onClick={() => runProbe('consultant', 'hitl_queue')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Consultant → HITL Sign-Off
            </button>
          </div>

          {probe && (
            <div
              className={`rounded-xl border p-5 ${
                probe.decision.allowed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-rose-200 bg-rose-50 text-rose-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-bold tracking-tight">
                  {probe.decision.allowed ? '200 ALLOWED' : '403 ACCESS BLOCKED'}
                </p>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/70 border border-current/20">
                  {probe.decision.policyId}
                </span>
              </div>
              <p className="mt-1.5 text-sm">{probe.decision.reason}</p>
              <p className="mt-2 text-xs opacity-80 font-mono">
                role={probe.role} · resource={probe.resource} · recorded in /audit
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'pii' && (
        <div className="sp-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">PII Redaction Playground</h2>
            <p className="mt-1 text-xs text-slate-500">
              Live regex masking for passports, BD NID (10/13/17 digits), BD/intl phones, and email addresses.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="pii-raw" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Raw input text
              </label>
              <textarea
                id="pii-raw"
                rows={7}
                value={piiInput}
                onChange={(e) => setPiiInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-3.5 text-xs font-mono text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-1.5">
                Redacted output ({piiPreview.piiCounts.total} tokens masked)
              </p>
              <pre className="w-full min-h-[168px] rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                {piiPreview.redactedText}
              </pre>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600 font-mono tabular-nums pt-2 border-t border-slate-100">
            <span>Passport: {piiPreview.piiCounts.passport}</span>
            <span>BD NID: {piiPreview.piiCounts.nid}</span>
            <span>Phone: {piiPreview.piiCounts.phone}</span>
            <span>Email: {piiPreview.piiCounts.email}</span>
          </div>
        </div>
      )}

      {tab === 'charter' && (
        <div className="sp-card p-6 space-y-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">OWASP &amp; Sandbox Guardrails</h2>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-600 leading-relaxed">
                <li>• Zero hardcoded API keys, tokens, or secrets in client source.</li>
                <li>• Centralized <code className="font-mono">canAccess()</code> boundary enforced on every role check.</li>
                <li>• Local-only synthetic state (<code className="font-mono">settlepath_state_v2</code>) with one-click Reset Demo Data.</li>
                <li>• Safe React text rendering — zero raw HTML injection.</li>
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Responsible AI Commitments</h2>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-600 leading-relaxed">
                <li>• Anti-bias rule: zero penalties for nationality, gender, age, or home institution.</li>
                <li>• Honest refusal on every guarantee-seeking prompt — never promises visa approval.</li>
                <li>• Mandatory human attorney review on low-confidence clauses and draft forms.</li>
                <li>• Informational tool only — clearly labeled "Not Legal Advice".</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Production Swap Environment Variables</h3>
            <p className="mt-1 text-xs text-slate-500">
              In production deployment, configure server-side keys behind proxy routes instead of browser storage:
            </p>
            <pre className="mt-2 rounded-lg bg-slate-50 p-3.5 text-xs font-mono text-slate-700 overflow-x-auto">
{`GEMINI_API_KEY="SERVER_SIDE_SECRET"
DATABASE_URL="postgres://..."
DATA_RESIDENCY_REGION="ca-central-1 | eu-west-2 | eu-central-1"`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
