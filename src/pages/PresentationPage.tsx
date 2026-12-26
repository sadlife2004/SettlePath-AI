import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';

const SLIDES = [
  {
    kicker: 'Slide 01 · Title',
    title: 'SettlePath AI',
    body: 'Calm, rules-first immigration case workflow built from Dhaka for Canada, UK, and Germany applicants — catching silent paperwork mistakes before a single filing fee is risked.',
    points: ['Zero login wall sandbox', 'Five deterministic agents', 'Mandatory human attorney sign-off'],
    notes: 'Open calmly: immigration anxiety is real. Lead with the promise of preventing avoidable errors, never guaranteeing visa approval.',
  },
  {
    kicker: 'Slide 02 · The Problem',
    title: 'Preventable refusals start in WhatsApp & spreadsheets',
    body: 'Applicants and boutique consultancies juggle PDFs across scattered chats — missing expired police clearances (>180d), passport buffer shortfalls, and tiny name variances.',
    points: ['8–12 admin hours wasted per file', '28% cross-doc error rate before automation', 'Non-refundable fees at risk: CAD $235 / GBP £490 / EUR €75'],
    notes: 'Anchor on Rafiqul Islam (#SP-2026-033): a realistic Dhaka graduate facing 3 silent blockers at once.',
  },
  {
    kicker: 'Slide 03 · Our Approach',
    title: 'Wise meets Linear for immigration prep',
    body: 'Calm whitespace, clear human language (English + Bangla), and progressive disclosure replace cluttered spreadsheets and intimidating legalese.',
    points: ['What matters right now', 'Why it matters (fee & rule)', 'Single clear next step'],
    notes: 'Highlight the anti-clutter design philosophy — anxious families need reassurance and clarity, not dense cockpit telemetry.',
  },
  {
    kicker: 'Slide 04 · 5 Role Workspaces',
    title: 'One source of truth, five strict role views',
    body: 'Switching roles in the header immediately mounts a dedicated workspace tailored for Client, Attorney, Consultant, Recruiter, or Admin.',
    points: ['Client: calm personal readiness', 'Attorney: HITL queue & docket', 'Recruiter: zero-PII skills ONLY (403 on legal files)'],
    notes: 'Demo live switching in the header from Client -> Recruiter -> Attorney.',
  },
  {
    kicker: 'Slide 05 · Cross-Doc Radar & Fee Guard',
    title: 'Catch errors before the embassy fee is paid',
    body: 'Deterministic checks compare passport vs transcript names, passport buffer months, CoS vs biometric dates, and 180-day PCC freshness.',
    points: ['"Md. Rafiqul Islam" vs "Rafiqul Islam"', '7m passport vs 30m required', 'Auto-submit stays locked while blockers exist'],
    notes: 'Show /demo-user?tab=cockpit on #SP-2026-033.',
  },
  {
    kicker: 'Slide 06 · Privacy & Multilingual Trust',
    title: 'Mask PII locally, reassure parents in Bangla',
    body: 'Passports, BD NIDs, phones, and emails are redacted strictly BEFORE generating calm Bangla + English summaries and 3-line zero-PII family updates.',
    points: ['4 regex redaction classes', 'Side-by-side redacted proof', 'One-click WhatsApp-ready BN/EN parent note'],
    notes: 'Emphasize that families in Dhaka often just want to know the file is on track — without forwarding sensitive IDs.',
  },
  {
    kicker: 'Slide 07 · Responsible AI & HITL Gate',
    title: 'Honest boundaries, never visa guarantees',
    body: 'Guarantee-seeking prompts trigger calm refusals. Low-confidence clauses like the bilingual Gift Deed (0.64) pause automatically for attorney approval.',
    points: ['Live confidence cutoff slider (0.50–0.95)', 'Attorney BN/EN quick replies sync back to client', 'Hash-chained audit log verifies every event'],
    notes: 'Jump to /demo-admin and approve or request revision on HITL-01.',
  },
  {
    kicker: 'Slide 08 · Architecture & Eval Proof',
    title: 'Rules-first engine keeps margins ~78–82%',
    body: 'Pure deterministic logic handles dates, masks, RBAC, and validation with millisecond latency. An 8-case eval loop verifies behavior live.',
    points: ['Zero external API dependency in sandbox', 'Clean adapter boundary for server LLM/DB swap', '8/8 deterministic checks pass'],
    notes: 'Run the live eval loop at /architecture during Q&A.',
  },
  {
    kicker: 'Slide 09 · Business Model (Projection)',
    title: 'Path to $104.20M Y5 ARR',
    body: 'Layered SaaS across Client Pro ($180/yr), Attorney/Consultancy ($1,800/yr), Recruiter Pack ($3,000/yr), and Campus Licenses ($5,000/yr).',
    points: ['Y1 Projection: $1.826M', 'Y3 Projection: $29.39M', 'Y5 Projection: $104.20M (interactive sensitivity slider)'],
    notes: 'Clearly label every figure as a Projection and demonstrate the sensitivity slider at /pitchdeck.',
  },
  {
    kicker: 'Slide 10 · Rollout Plan',
    title: 'Local to National to Global',
    body: 'Start where cross-document friction hurts most — Dhaka graduates — then scale across 64 districts and into Canada, UK, and Germany.',
    points: ['Day 1–30: 5 Dhaka campus workshops + 10 pilots', 'Day 31–60: bKash/SSLCommerz + 64 districts', 'Day 61–90: Canada (PIPEDA), UK (GDPR), Germany (GDPR)'],
    notes: 'Close by inviting evaluators to tick off F1–F10 at /features and verify the audit chain at /audit.',
  },
];

export function PresentationPage() {
  const [index, setIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(SLIDES.length - 1, i + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const slide = SLIDES[index];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Presentation Deck</h1>
          <p className="mt-0.5 text-xs text-slate-500">Use Left/Right arrow keys or buttons below · 10 slides</p>
        </div>
        <button
          type="button"
          onClick={() => setShowNotes((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer self-start sm:self-auto ${
            showNotes
              ? 'border-teal-200 bg-teal-50 text-teal-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          {showNotes ? 'Hide Speaker Notes' : 'Show Speaker Notes'}
        </button>
      </div>

      {/* Airy Slide Canvas */}
      <div className="sp-card min-h-[380px] p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-teal-700 tabular-nums">{slide.kicker}</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
            {slide.title}
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">{slide.body}</p>
          <ul className="mt-6 space-y-2.5">
            {slide.points.map((pt) => (
              <li key={pt} className="text-sm text-slate-800 flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0D9488] shrink-0" aria-hidden="true" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Controls */}
        <div className="mt-10 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          <div className="flex items-center gap-1.5" aria-label="Slide progress">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === index ? 'w-6 bg-[#0D9488]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            disabled={index === SLIDES.length - 1}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showNotes && (
        <div className="sp-card p-5 text-sm text-slate-600 leading-relaxed">
          <p className="text-xs font-semibold text-slate-900 mb-1">Speaker Notes (Slide {index + 1})</p>
          {slide.notes}
        </div>
      )}
    </div>
  );
}
