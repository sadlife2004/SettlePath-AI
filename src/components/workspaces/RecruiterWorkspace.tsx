import { useState } from 'react';
import { ShieldBan, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { RECRUITER_SKILL_PROFILES } from '../../data/seedData';
import { canAccess } from '../../services/aiEngine';
import type { RBACDecision } from '../../types';
import { RoleContextStrip } from './RoleContextStrip';

export function RecruiterWorkspace() {
  const { auditLog, pushToast } = useApp();
  const [probeResult, setProbeResult] = useState<RBACDecision | null>(null);

  const handleProbeRestricted = () => {
    const decision = canAccess('recruiter', 'legal_case');
    setProbeResult(decision);
    auditLog({
      actorRole: 'recruiter',
      action: 'RBAC_DENY_WORKSPACE',
      target: '#SP-2026-033 (legal_case)',
      outcome: 'DENY',
      policyId: decision.policyId,
      detail: decision.reason,
    });
    pushToast('403 Access Blocked — logged to audit trail', 'rose');
  };

  return (
    <div className="space-y-6">
      <RoleContextStrip role="recruiter" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Verified Profiles</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {RECRUITER_SKILL_PROFILES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Zero passports, names, or NIDs exposed</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">PII Access Level</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-amber-700 tabular-nums">403 Lock</p>
          <p className="mt-1 text-xs text-slate-500">Enforced by LEGAL_PII_DENY_RECRUITER</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Active Corridors</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">3</p>
          <p className="mt-1 text-xs text-slate-500">Canada, UK, and Germany</p>
        </div>
      </div>

      {/* Focus Right Now: Zero-PII Verified Talent Directory */}
      <div className="sp-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-800">Focus right now · Zero-PII Talent Pool</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Review verified skills without seeing sensitive legal files
            </h3>
          </div>
          <button
            type="button"
            onClick={handleProbeRestricted}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldBan className="h-4 w-4" />
            Test requesting #SP-2026-033
          </button>
        </div>

        {probeResult && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            <p className="font-semibold">
              {probeResult.statusCode} ACCESS BLOCKED · <span className="font-mono text-xs">{probeResult.policyId}</span>
            </p>
            <p className="mt-0.5 text-xs text-rose-800">{probeResult.reason}</p>
          </div>
        )}

        <div className="mt-6 border-t border-slate-100 divide-y divide-slate-100">
          {RECRUITER_SKILL_PROFILES.map((profile) => (
            <div key={profile.id} className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-teal-700 shrink-0" />
                  <p className="text-sm font-semibold text-slate-900">
                    {profile.displayCode} — {profile.targetRole}
                  </p>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {profile.field} · {profile.degreeLevel} · {profile.yearsExp} {profile.yearsExp === 1 ? 'yr' : 'yrs'} exp · {profile.corridor} · Available {profile.availability}
                </p>
                <p className="text-xs text-slate-600 mt-1.5">
                  Skills: {profile.verifiedSkills.join(', ')} · Languages: {profile.languages.join(', ')}
                </p>
              </div>
              <div className="shrink-0">
                <span className="inline-flex text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md whitespace-nowrap">
                  {profile.visaReadinessBand}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sp-card p-5 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Need to inspect the full RBAC enforcement matrix or simulate Attorney vs Recruiter probes?
        </p>
        <Link to="/security" className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap shrink-0">
          Open Security Simulator
        </Link>
      </div>
    </div>
  );
}
