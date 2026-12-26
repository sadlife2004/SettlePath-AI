import { X } from 'lucide-react';
import { AdminWorkspace } from '../components/workspaces/AdminWorkspace';
import { AttorneyWorkspace } from '../components/workspaces/AttorneyWorkspace';
import { ClientWorkspace } from '../components/workspaces/ClientWorkspace';
import { ConsultantWorkspace } from '../components/workspaces/ConsultantWorkspace';
import { RecruiterWorkspace } from '../components/workspaces/RecruiterWorkspace';
import { useApp } from '../context/AppContext';
import { ROLE_META } from '../data/seedData';

export function AppWorkspacePage() {
  const { state, dismissOrientation } = useApp();

  const renderWorkspace = () => {
    switch (state.activeRole) {
      case 'attorney':
        return <AttorneyWorkspace />;
      case 'consultant':
        return <ConsultantWorkspace />;
      case 'recruiter':
        return <RecruiterWorkspace />;
      case 'admin':
        return <AdminWorkspace />;
      case 'client':
      default:
        return <ClientWorkspace />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact dismissible 3-step orientation strip */}
      {!state.orientationDismissed && (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Quick tour:</span>
            <span>1. Switch role in top-right header</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>2. Inspect #SP-2026-033 in Case Sandbox</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>3. Review HITL queue &amp; Audit Log</span>
          </div>
          <button
            type="button"
            onClick={dismissOrientation}
            aria-label="Dismiss quick tour"
            className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {ROLE_META[state.activeRole].label} Workspace
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Dedicated interface mounted for the active role. Every action persists locally and logs to the audit chain.
        </p>
      </div>

      {renderWorkspace()}
    </div>
  );
}
