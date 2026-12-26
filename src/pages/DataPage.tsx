import { Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RECRUITER_SKILL_PROFILES } from '../data/seedData';

export function DataPage() {
  const { state, pushToast } = useApp();

  const tables = [
    {
      entity: 'CaseRecord',
      count: state.cases.length,
      pii: 'Medium',
      retention: 'Local session / 7yr prod archive',
      description: 'Corridor, pathway, passport months, PCC issued date, fee label, attorney feedback.',
    },
    {
      entity: 'EvidenceItem',
      count: state.evidence.length,
      pii: 'High',
      retention: 'Encrypted object store in prod',
      description: 'Folder category, status, expiry flag, PII sensitivity tag, synthetic summary note.',
    },
    {
      entity: 'RecruiterSkillProfile',
      count: RECRUITER_SKILL_PROFILES.length,
      pii: 'None',
      retention: 'Consent-gated talent directory',
      description: 'Display code, degree band, corridor, skills, and readiness label — zero citizen PII.',
    },
    {
      entity: 'HITLItem',
      count: state.hitlQueue.length,
      pii: 'High',
      retention: 'Audit-bound legal decision log',
      description: 'Escalated low-confidence snippets with attorney decision notes and timestamps.',
    },
    {
      entity: 'GeneratedForm',
      count: state.generatedForms.length,
      pii: 'High',
      retention: 'Draft only until signed off',
      description: 'IMM 1294, UK Skilled Worker, and Germany Opportunity Card drafts locked for review.',
    },
    {
      entity: 'AuditEvent',
      count: state.auditEvents.length,
      pii: 'Low',
      retention: 'Append-only hash chain',
      description: 'Actor role, action, outcome, policy ID, prevHash -> currHash integrity chain.',
    },
  ];

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Downloaded ${filename}`, 'emerald');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      syntheticDemoOnly: true,
      cases: state.cases,
      evidence: state.evidence,
      recruiterSafeProfiles: RECRUITER_SKILL_PROFILES,
      hitlQueue: state.hitlQueue,
    };
    downloadFile('settlepath_synthetic_dataset.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  const handleExportCsv = () => {
    const header = 'id,applicantName,corridor,pathway,filingFee,passportMonthsRemaining,pccIssuedDate,status\n';
    const rows = state.cases
      .map(
        (c) =>
          `${c.id},"${c.applicantName}",${c.corridor},"${c.pathway}","${c.filingFeeLabel}",${c.passportMonthsRemaining},${c.pccIssuedDate},${c.status}`,
      )
      .join('\n');
    downloadFile('settlepath_synthetic_cases.csv', header + rows, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Data Dictionary</h1>
          <p className="mt-1 text-sm text-slate-600">
            All records in this sandbox are synthetic and stored locally under{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">settlepath_state_v2</code>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download JSON
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0F766E] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV
          </button>
        </div>
      </div>

      <div className="sp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[700px]">
            <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-3 px-5 font-medium">Entity</th>
                <th className="py-3 px-4 font-medium text-right">Records</th>
                <th className="py-3 px-4 font-medium">PII Sensitivity</th>
                <th className="py-3 px-4 font-medium">Key Fields &amp; Purpose</th>
                <th className="py-3 px-5 font-medium">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tables.map((t) => (
                <tr key={t.entity} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-900">{t.entity}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">{t.count}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex text-xs font-medium px-2 py-0.5 rounded-md ${
                        t.pii === 'High'
                          ? 'bg-rose-50 text-rose-700'
                          : t.pii === 'Medium'
                            ? 'bg-amber-50 text-amber-800'
                            : t.pii === 'Low'
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {t.pii}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-sm">{t.description}</td>
                  <td className="py-3.5 px-5 text-xs text-slate-500">{t.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
