import { ROLE_META } from '../../data/seedData';
import type { Role } from '../../types';

export function RoleContextStrip({ role }: { role: Role }) {
  const meta = ROLE_META[role];
  return (
    <section
      aria-label={`${meta.label} role context`}
      className={`rounded-xl border ${meta.tintBorder} ${meta.tintBg} px-5 py-4`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} aria-hidden="true" />
            <h2 className={`text-sm font-semibold ${meta.tintText}`}>{meta.label} Workspace</h2>
          </div>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">{meta.shortScope}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 shrink-0">
          <span>
            <span className="font-medium text-emerald-700">Allowed:</span> {meta.allowed.slice(0, 2).join(', ')}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            <span className="font-medium text-rose-700">Blocked:</span> {meta.blocked[0]}
          </span>
        </div>
      </div>
    </section>
  );
}
