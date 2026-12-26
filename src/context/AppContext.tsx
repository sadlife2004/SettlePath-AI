import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialState, ROLE_META } from '../data/seedData';
import { computeChainHash } from '../services/aiEngine';
import type {
  AppState,
  AuditEvent,
  EvalResult,
  EvidenceItem,
  GeneratedForm,
  HarnessConfig,
  Role,
} from '../types';

const STORAGE_KEY = 'settlepath_state_v2';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'teal' | 'emerald' | 'amber' | 'rose';
}

interface AppContextValue {
  state: AppState;
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  switchRole: (role: Role, silent?: boolean) => void;
  setSelectedCaseId: (caseId: string) => void;
  auditLog: (entry: {
    actorRole?: Role;
    action: string;
    target: string;
    outcome: AuditEvent['outcome'];
    policyId?: string;
    detail: string;
  }) => void;
  addEvidence: (item: EvidenceItem) => void;
  updateEvidenceStatus: (id: string, status: EvidenceItem['status']) => void;
  saveGeneratedForm: (form: GeneratedForm) => void;
  decideHITL: (
    hitlId: string,
    decision: 'approved' | 'revision_requested',
    note: string,
  ) => void;
  updateHarnessConfig: (patch: Partial<HarnessConfig>) => void;
  toggleFeatureFlag: (key: keyof HarnessConfig['flags']) => void;
  toggleVerifiedFeature: (featureId: string) => void;
  setEvalResults: (results: EvalResult[]) => void;
  dismissOrientation: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      parsed &&
      parsed.schemaVersion === 2 &&
      Array.isArray(parsed.cases) &&
      Array.isArray(parsed.evidence) &&
      Array.isArray(parsed.hitlQueue) &&
      Array.isArray(parsed.auditEvents) &&
      parsed.harnessConfig
    ) {
      return {
        ...createInitialState(),
        ...parsed,
        harnessConfig: {
          ...createInitialState().harnessConfig,
          ...parsed.harnessConfig,
          flags: {
            ...createInitialState().harnessConfig.flags,
            ...(parsed.harnessConfig.flags ?? {}),
          },
        },
      };
    }
  } catch {
    // Ignore malformed localStorage and fall back cleanly
  }
  return createInitialState();
}

function appendAudit(
  events: AuditEvent[],
  entry: {
    actorRole: Role;
    action: string;
    target: string;
    outcome: AuditEvent['outcome'];
    policyId?: string;
    detail: string;
  },
): AuditEvent[] {
  const prevHash = events.length > 0 ? events[events.length - 1].currHash : '0000000000000000';
  const id = `AUD-${String(events.length + 1).padStart(3, '0')}`;
  const timestamp = new Date().toISOString();
  const payload = JSON.stringify({
    id,
    timestamp,
    actorRole: entry.actorRole,
    action: entry.action,
    target: entry.target,
    outcome: entry.outcome,
    detail: entry.detail,
  });
  const currHash = computeChainHash(prevHash, payload);
  return [
    ...events,
    {
      id,
      timestamp,
      actorRole: entry.actorRole,
      action: entry.action,
      target: entry.target,
      outcome: entry.outcome,
      policyId: entry.policyId,
      detail: entry.detail,
      prevHash,
      currHash,
    },
  ];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in sandboxed iframes
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'teal') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const switchRole = useCallback(
    (role: Role, silent = false) => {
      setState((prev) => ({
        ...prev,
        activeRole: role,
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: role,
          action: 'ROLE_SWITCH',
          target: `/app (${role})`,
          outcome: 'INFO',
          policyId: 'ROLE_CONTEXT_SWITCH',
          detail: `Switched active workspace persona from ${prev.activeRole} to ${role}.`,
        }),
      }));
      if (!silent) {
        pushToast(`Switched to ${ROLE_META[role].label} workspace`, 'teal');
      }
    },
    [pushToast],
  );

  const setSelectedCaseId = useCallback((caseId: string) => {
    setState((prev) => ({ ...prev, selectedCaseId: caseId }));
  }, []);

  const auditLog = useCallback(
    (entry: {
      actorRole?: Role;
      action: string;
      target: string;
      outcome: AuditEvent['outcome'];
      policyId?: string;
      detail: string;
    }) => {
      setState((prev) => ({
        ...prev,
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: entry.actorRole ?? prev.activeRole,
          action: entry.action,
          target: entry.target,
          outcome: entry.outcome,
          policyId: entry.policyId,
          detail: entry.detail,
        }),
      }));
    },
    [],
  );

  const addEvidence = useCallback(
    (item: EvidenceItem) => {
      setState((prev) => ({
        ...prev,
        evidence: [item, ...prev.evidence],
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: prev.activeRole,
          action: 'EVIDENCE_ADDED',
          target: item.id,
          outcome: item.status === 'expired' ? 'ESCALATE' : 'ALLOW',
          policyId: item.status === 'expired' ? 'RULE-PCC-180D' : 'EVIDENCE_ORGANIZER',
          detail: `Added "${item.title}" to #${item.caseId} (${item.category}, ${item.status}).`,
        }),
      }));
      pushToast(`Added "${item.title}" to Evidence Vault`, 'emerald');
    },
    [pushToast],
  );

  const updateEvidenceStatus = useCallback((id: string, status: EvidenceItem['status']) => {
    setState((prev) => {
      const target = prev.evidence.find((e) => e.id === id);
      return {
        ...prev,
        evidence: prev.evidence.map((e) => (e.id === id ? { ...e, status } : e)),
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: prev.activeRole,
          action: 'EVIDENCE_STATUS_UPDATE',
          target: id,
          outcome: 'INFO',
          detail: `Updated "${target?.title ?? id}" status to ${status}.`,
        }),
      };
    });
  }, []);

  const saveGeneratedForm = useCallback(
    (form: GeneratedForm) => {
      setState((prev) => ({
        ...prev,
        generatedForms: [form, ...prev.generatedForms].slice(0, 12),
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: prev.activeRole,
          action: 'FORM_DRAFT_GENERATED',
          target: `${form.templateId} (#${form.caseId})`,
          outcome: 'ESCALATE',
          policyId: 'REQUIRES_ATTORNEY_REVIEW',
          detail: `Generated ${form.templateName} draft (${form.conflictWarnings.length} warnings, attorney sign-off required).`,
        }),
      }));
      pushToast(`Draft ready — requires attorney review`, 'teal');
    },
    [pushToast],
  );

  const decideHITL = useCallback(
    (hitlId: string, decision: 'approved' | 'revision_requested', note: string) => {
      const decidedAt = new Date().toISOString();
      setState((prev) => {
        const target = prev.hitlQueue.find((h) => h.id === hitlId);
        if (!target) return prev;
        const action = decision === 'approved' ? 'HITL_APPROVED' : 'HITL_REVISION_REQUESTED';
        const outcome: AuditEvent['outcome'] = decision === 'approved' ? 'ALLOW' : 'ESCALATE';
        return {
          ...prev,
          hitlQueue: prev.hitlQueue.map((h) =>
            h.id === hitlId
              ? {
                  ...h,
                  status: decision,
                  decisionNote: note,
                  decidedBy: 'Licensed Attorney (Demo)',
                  decidedAt,
                }
              : h,
          ),
          cases: prev.cases.map((c) =>
            c.id === target.caseId
              ? {
                  ...c,
                  status: decision === 'approved' ? 'approved' : 'revision_requested',
                  attorneyFeedback: {
                    decision,
                    message: note,
                    author: 'Attorney Reviewer (Demo)',
                    timestamp: decidedAt,
                  },
                }
              : c,
          ),
          auditEvents: appendAudit(prev.auditEvents, {
            actorRole: prev.activeRole,
            action,
            target: `${hitlId} (#${target.caseId})`,
            outcome,
            policyId: 'RULE-HITL-078',
            detail: `${decision === 'approved' ? 'Approved' : 'Requested revision on'} "${target.title}". Note sent to client cockpit.`,
          }),
        };
      });
      pushToast(
        decision === 'approved'
          ? 'Approved — client feedback updated'
          : 'Revision requested — sent to client cockpit',
        decision === 'approved' ? 'emerald' : 'amber',
      );
    },
    [pushToast],
  );

  const updateHarnessConfig = useCallback(
    (patch: Partial<HarnessConfig>) => {
      setState((prev) => {
        const nextConfig: HarnessConfig = { ...prev.harnessConfig, ...patch };
        return {
          ...prev,
          harnessConfig: nextConfig,
          auditEvents: appendAudit(prev.auditEvents, {
            actorRole: prev.activeRole,
            action: 'CONFIG_UPDATE',
            target: 'harnessConfig',
            outcome: 'INFO',
            policyId: 'ADMIN_GOVERNANCE_ALLOW',
            detail: `Updated harness thresholds (cutoff=${nextConfig.confidenceCutoff.toFixed(2)}, passportBuffer=${nextConfig.passportBufferMonths}m).`,
          }),
        };
      });
    },
    [],
  );

  const toggleFeatureFlag = useCallback(
    (key: keyof HarnessConfig['flags']) => {
      setState((prev) => {
        const nextVal = !prev.harnessConfig.flags[key];
        return {
          ...prev,
          harnessConfig: {
            ...prev.harnessConfig,
            flags: {
              ...prev.harnessConfig.flags,
              [key]: nextVal,
            },
          },
          auditEvents: appendAudit(prev.auditEvents, {
            actorRole: prev.activeRole,
            action: 'FLAG_TOGGLE',
            target: key,
            outcome: 'INFO',
            policyId: 'ADMIN_GOVERNANCE_ALLOW',
            detail: `Set feature flag "${key}" to ${nextVal ? 'ON' : 'OFF'}.`,
          }),
        };
      });
    },
    [],
  );

  const toggleVerifiedFeature = useCallback((featureId: string) => {
    setState((prev) => {
      const exists = prev.verifiedFeatures.includes(featureId);
      const next = exists
        ? prev.verifiedFeatures.filter((id) => id !== featureId)
        : [...prev.verifiedFeatures, featureId];
      return { ...prev, verifiedFeatures: next };
    });
  }, []);

  const setEvalResults = useCallback(
    (results: EvalResult[]) => {
      const passedCount = results.filter((r) => r.passed).length;
      const runAt = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lastEvalResults: results,
        lastEvalRunAt: runAt,
        auditEvents: appendAudit(prev.auditEvents, {
          actorRole: prev.activeRole,
          action: 'EVAL_LOOP_RUN',
          target: '8-case-suite',
          outcome: passedCount === results.length ? 'ALLOW' : 'ESCALATE',
          policyId: 'HARNESS_EVAL_V2',
          detail: `Executed deterministic eval loop: ${passedCount}/${results.length} passed.`,
        }),
      }));
      pushToast(`Eval complete: ${passedCount}/${results.length} passed`, passedCount === results.length ? 'emerald' : 'amber');
    },
    [pushToast],
  );

  const dismissOrientation = useCallback(() => {
    setState((prev) => ({ ...prev, orientationDismissed: true }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(fresh);
    pushToast('Demo data reset to clean synthetic state', 'teal');
  }, [pushToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      toasts,
      pushToast,
      dismissToast,
      switchRole,
      setSelectedCaseId,
      auditLog,
      addEvidence,
      updateEvidenceStatus,
      saveGeneratedForm,
      decideHITL,
      updateHarnessConfig,
      toggleFeatureFlag,
      toggleVerifiedFeature,
      setEvalResults,
      dismissOrientation,
      resetDemoData,
    }),
    [
      state,
      toasts,
      pushToast,
      dismissToast,
      switchRole,
      setSelectedCaseId,
      auditLog,
      addEvidence,
      updateEvidenceStatus,
      saveGeneratedForm,
      decideHITL,
      updateHarnessConfig,
      toggleFeatureFlag,
      toggleVerifiedFeature,
      setEvalResults,
      dismissOrientation,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
