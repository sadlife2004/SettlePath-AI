import { ArrowRight, CalendarCheck, FileCheck2, FolderCheck, Languages, Mic, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function OverviewPage() {
  const { switchRole } = useApp();

  return (
    <div className="space-y-10">
      {/* Fresh Hero Section */}
      <section className="sp-card px-6 py-10 sm:px-10 sm:py-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-700">
            Dhaka to Canada, UK &amp; Germany · Sandbox Mode · Zero External API Required
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
            Prepare calmer, <span className="whitespace-nowrap">error-free</span> visa cases before a single fee is risked.
          </h1>
          <p className="mt-4 text-[15px] text-slate-600 leading-relaxed max-w-xl">
            Catch passport expiry gaps, name spelling mismatches, and expired police clearances automatically.
            Translate legal notices into calm Bangla and English with zero PII leaked — always requiring human attorney sign-off.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/demo-user?tab=cockpit"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Try Case Sandbox
            </Link>
          </div>
        </div>

        {/* Calm 3-Step Visual Strip separated by top hairline */}
        <div className="mt-10 pt-7 border-t border-slate-100 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-teal-700 tabular-nums">01. Catch mismatches</p>
            <p className="mt-1 text-sm font-medium text-slate-900">Deterministic rules check</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Spot expired PCCs (&gt;180d), passport buffer shortfalls, and CoS/biometric date conflicts before filing.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-700 tabular-nums">02. Mask &amp; explain</p>
            <p className="mt-1 text-sm font-medium text-slate-900">Private Bangla + English clarity</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Redact passport, NID, phone, and email locally before creating calm summaries or zero-PII parent updates.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-700 tabular-nums">03. Attorney sign-off</p>
            <p className="mt-1 text-sm font-medium text-slate-900">Mandatory HITL gate</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Every low-confidence clause and draft form pauses for licensed attorney review and chained audit logging.
            </p>
          </div>
        </div>
      </section>

      {/* Impact Metrics — max 3 simple KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Prep &amp; Review Time</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">10h → 1.5h</p>
          <p className="mt-1 text-xs text-slate-500">Target per applicant file</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Cross-Doc Error Rate</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">28% → &lt;3%</p>
          <p className="mt-1 text-xs text-slate-500">Caught before fee payment</p>
        </div>
        <div className="sp-card p-5">
          <p className="text-xs font-medium text-slate-500">Attorney HITL Sign-Off</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">100%</p>
          <p className="mt-1 text-xs text-slate-500">Never guarantees visa outcomes</p>
        </div>
      </section>

      {/* Broker vs Chatbot vs SettlePath Comparison Table */}
      <section className="sp-card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Why teams replace spreadsheets and generic chats</h2>
          <p className="mt-1 text-sm text-slate-600">
            Clear comparison across accuracy, privacy, and human accountability.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-3 px-6 font-medium">Workflow dimension</th>
                <th className="py-3 px-4 font-medium">Manual Broker / WhatsApp</th>
                <th className="py-3 px-4 font-medium">Generic AI Chatbot</th>
                <th className="py-3 px-6 font-semibold text-teal-800">SettlePath AI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="py-3.5 px-6 font-medium text-slate-900">Cross-document mismatches</td>
                <td className="py-3.5 px-4">Manual eye-balling</td>
                <td className="py-3.5 px-4">Misses subtle date math</td>
                <td className="py-3.5 px-6 font-medium text-emerald-700">Deterministic rule checks</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-slate-900">Passport / NID privacy</td>
                <td className="py-3.5 px-4">Raw PDFs in chat threads</td>
                <td className="py-3.5 px-4">PII pasted into prompts</td>
                <td className="py-3.5 px-6 font-medium text-emerald-700">Regex masking before summary</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-slate-900">Role boundaries</td>
                <td className="py-3.5 px-4">Everyone sees everything</td>
                <td className="py-3.5 px-4">No access control</td>
                <td className="py-3.5 px-6 font-medium text-emerald-700">Hard 403 RBAC matrix</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-slate-900">Visa approval claims</td>
                <td className="py-3.5 px-4">Informal promises</td>
                <td className="py-3.5 px-4">Overconfident guesses</td>
                <td className="py-3.5 px-6 font-medium text-emerald-700">Honest refusal + attorney gate</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Clean 5-Agent Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Five deterministic workflow agents</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Zero external API keys needed in this sandbox. Every output validates and logs to the audit chain.
            </p>
          </div>
          <Link to="/architecture" className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap">
            Inspect architecture &amp; evals →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: CalendarCheck,
              title: 'Case & Deadline Agent',
              desc: 'Audits passport buffer, 180-day PCC freshness, name/date diffs, and non-refundable fee risk.',
              to: '/demo-user?tab=cockpit',
            },
            {
              icon: FolderCheckIcon,
              title: 'Evidence Organizer',
              desc: 'Classifies records into Identity, Academic, Financial, and Police/Medical with expiry flags.',
              to: '/demo-user?tab=evidence',
            },
            {
              icon: Languages,
              title: 'Multilingual Comms & PII Shield',
              desc: 'Masks passports, NID, phones, and emails before generating Bangla + English summaries.',
              to: '/demo-user?tab=comms',
            },
            {
              icon: FileCheck2,
              title: 'Form & Cover Letter Drafts',
              desc: 'Builds IMM 1294, UK Skilled Worker, and Germany Opportunity Card drafts locked for legal review.',
              to: '/demo-user?tab=forms',
            },
            {
              icon: Mic,
              title: 'Interview Coach',
              desc: 'Scores clarity and consistency, rewrites shaky answers, and refuses guarantee-seeking prompts.',
              to: '/demo-user?tab=interview',
            },
            {
              icon: ShieldCheck,
              title: 'Attorney HITL & RBAC Gate',
              desc: 'Escalates low-confidence files to /demo-admin and blocks recruiter access to legal PII (403).',
              to: '/demo-admin',
              onClick: () => switchRole('attorney', true),
            },
          ].map((agent) => (
            <Link
              key={agent.title}
              to={agent.to}
              onClick={agent.onClick}
              className="sp-card p-5 hover:border-teal-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <agent.icon className="h-5 w-5 text-teal-700" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{agent.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{agent.desc}</p>
              </div>
              <span className="mt-4 text-xs font-medium text-teal-700">Try workflow →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// Clean wrapper icon avoiding undefined import issues
function FolderCheckIcon({ className }: { className?: string }) {
  return <FolderCheck className={className} />;
}
