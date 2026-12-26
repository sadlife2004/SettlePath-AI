import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext';
import { ARR_BASE_TIERS, LAUNCH_KIT_ITEMS } from '../data/seedData';

type PitchTab = 'market' | 'projection' | 'launch';

function formatMillions(val: number): string {
  if (val < 2) return `$${val.toFixed(3)}M`;
  return `$${val.toFixed(2)}M`;
}

export function PitchDeckPage() {
  const { pushToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as PitchTab) || 'projection';
  const [tab, setTab] = useState<PitchTab>(
    ['market', 'projection', 'launch'].includes(initialTab) ? initialTab : 'projection',
  );
  const [multiplier, setMultiplier] = useState<number>(1.0);

  useEffect(() => {
    const t = searchParams.get('tab') as PitchTab | null;
    if (t && ['market', 'projection', 'launch'].includes(t) && t !== tab) {
      setTab(t);
    }
  }, [searchParams, tab]);

  const changeTab = (next: PitchTab) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const chartData = [0, 1, 2, 3, 4].map((yearIdx) => {
    const row: Record<string, string | number> = { year: `Y${yearIdx + 1}` };
    let total = 0;
    for (const tier of ARR_BASE_TIERS) {
      const m = (tier.users[yearIdx] * tier.priceUsd * multiplier) / 1_000_000;
      row[tier.key] = Number(m.toFixed(3));
      total += m;
    }
    row.total = Number(total.toFixed(3));
    return row;
  });

  const y1Total = Number(chartData[0].total);
  const y5Total = Number(chartData[4].total);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore iframe clipboard restriction
    }
    pushToast(`Copied! ${label}`, 'emerald');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pitch, Projection &amp; Launch Kit</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every financial figure below is explicitly labeled as a <strong>Projection</strong>.
        </p>
      </div>

      {/* 3 clean tabs */}
      <div className="overflow-x-auto pb-1">
        <div role="tablist" className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl min-w-max">
          {[
            { key: 'market' as PitchTab, label: 'Market & Pitch' },
            { key: 'projection' as PitchTab, label: '5-Year Projection' },
            { key: 'launch' as PitchTab, label: 'Launch Kit' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => changeTab(item.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'market' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Est. SaaS Gross Margin</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">78–82%</p>
              <p className="mt-1 text-xs text-slate-500">Projection · rules-first engine</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Y5 Total ARR (Base)</p>
              <p className="mt-1 text-2xl font-bold text-teal-700 tabular-nums">$104.20M</p>
              <p className="mt-1 text-xs text-slate-500">Projection · 4 revenue streams</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Rollout Corridors</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">CA · UK · DE</p>
              <p className="mt-1 text-xs text-slate-500">Launching from Dhaka, BD</p>
            </div>
          </div>

          <div className="sp-card p-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h2 className="text-sm font-semibold text-teal-700">Local · Dhaka, Bangladesh</h2>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Universities (DIU, DU, BUET, NSU), IELTS hubs, and boutique consultancies with BDT/USD tiered pricing.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-teal-700">National · 64 Districts</h2>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Bangla + English parent-friendly summaries, diaspora support, and local bKash / SSLCommerz rails.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-teal-700">Global · First 3 Corridors</h2>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Canada (EN/FR, CAD, PIPEDA), UK (EN, GBP, UK GDPR, London), and Germany (DE/EN, EUR, EU GDPR, Frankfurt).
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'projection' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Y1 Total ARR (Projection)</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{formatMillions(y1Total)}</p>
              <p className="mt-1 text-xs text-slate-500">Sensitivity {multiplier.toFixed(2)}x</p>
            </div>
            <div className="sp-card p-5">
              <p className="text-xs font-medium text-slate-500">Y5 Total ARR (Projection)</p>
              <p className="mt-1 text-2xl font-bold text-teal-700 tabular-nums">{formatMillions(y5Total)}</p>
              <p className="mt-1 text-xs text-slate-500">Base case = $104.20M</p>
            </div>
            <div className="sp-card p-5">
              <label htmlFor="sensitivity-slider" className="text-xs font-medium text-slate-500 block">
                Sensitivity Multiplier
              </label>
              <input
                id="sensitivity-slider"
                type="range"
                min={0.6}
                max={1.4}
                step={0.05}
                value={multiplier}
                onChange={(e) => setMultiplier(Number(e.target.value))}
                className="w-full mt-2 accent-[#0D9488] cursor-pointer"
              />
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">{multiplier.toFixed(2)}x of base volumes</p>
            </div>
          </div>

          <section className="sp-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">5-Year ARR Breakdown (Projection · USD Millions)</h2>
              <button
                type="button"
                onClick={() => setMultiplier(1.0)}
                className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
              >
                Reset to 1.00x base
              </button>
            </div>
            <div className="h-72 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475569' }} tickFormatter={(v) => `$${v}M`} />
                  <Tooltip
                    formatter={(value) => [`$${Number(value ?? 0).toFixed(2)}M (Projection)`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="clientPro" stackId="a" name="Client Pro" fill="#0D9488" />
                  <Bar dataKey="attorneySaas" stackId="a" name="Attorney SaaS" fill="#059669" />
                  <Bar dataKey="recruiterPack" stackId="a" name="Recruiter Pack" fill="#0284C7" />
                  <Bar dataKey="campusLicense" stackId="a" name="Campus License" fill="#64748B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="sp-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[700px]">
                <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-5 font-medium">Revenue Tier (Projection)</th>
                    <th className="py-3 px-3 font-medium text-right">Y1</th>
                    <th className="py-3 px-3 font-medium text-right">Y2</th>
                    <th className="py-3 px-3 font-medium text-right">Y3</th>
                    <th className="py-3 px-3 font-medium text-right">Y4</th>
                    <th className="py-3 px-5 font-medium text-right">Y5</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
                  {ARR_BASE_TIERS.map((tier) => (
                    <tr key={tier.key} className="hover:bg-slate-50/60">
                      <td className="py-3 px-5 font-sans">
                        <p className="font-semibold text-slate-900">{tier.name}</p>
                        <p className="text-[11px] text-slate-500">{tier.priceLabel}</p>
                      </td>
                      {tier.users.map((u, idx) => {
                        const scaledUsers = Math.round(u * multiplier);
                        const arrM = (u * tier.priceUsd * multiplier) / 1_000_000;
                        return (
                          <td key={idx} className="py-3 px-3 text-right text-slate-700 last:pr-5">
                            <p className="font-semibold text-slate-900">{formatMillions(arrM)}</p>
                            <p className="text-[11px] text-slate-400">{scaledUsers.toLocaleString()}</p>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="bg-teal-50/50 font-semibold">
                    <td className="py-3.5 px-5 font-sans text-teal-900">TOTAL ARR (Projection)</td>
                    {chartData.map((row) => (
                      <td key={String(row.year)} className="py-3.5 px-3 text-right text-teal-900 last:pr-5">
                        {formatMillions(Number(row.total))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'launch' && (
        <div className="space-y-4">
          {LAUNCH_KIT_ITEMS.map((item) => (
            <section key={item.id} className="sp-card p-6 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-semibold text-slate-900">{item.label}</h2>
                <button
                  type="button"
                  onClick={() => handleCopy(item.text, item.label)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50 hover:border-teal-200 transition-colors cursor-pointer shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
              <pre className="rounded-lg bg-slate-50 p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                {item.text}
              </pre>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
