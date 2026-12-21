import React, { useState } from 'react';
import { Calculator, Check, Minus } from 'lucide-react';

type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

const CURRENCIES: Record<CurrencyCode, { symbol: string; defaultMonthly: number; step: number }> = {
  USD: { symbol: '$', defaultMonthly: 22, step: 1 },
  INR: { symbol: '₹', defaultMonthly: 1800, step: 100 },
  EUR: { symbol: '€', defaultMonthly: 20, step: 1 },
  GBP: { symbol: '£', defaultMonthly: 18, step: 1 },
};

const COMPARISON_ROWS = [
  { label: 'Monthly software subscription', vox: 'None ($0 · MIT license)', cloud: 'Often recurring monthly tiers' },
  { label: 'API key for local narration', vox: 'Not required', cloud: 'Usually required for API workflows' },
  { label: 'Offline operation', vox: 'Yes, after initial setup', cloud: 'Requires active internet' },
  { label: 'Where voice processing runs', vox: 'On your Windows PC', cloud: 'On remote cloud servers' },
  { label: 'Hardware requirement', vox: 'Windows 11 PC; GPU optional for Kokoro', cloud: 'Works in almost any browser' },
  { label: 'Setup & disk space', vox: 'Install + ~6–12 GB initial tools/models', cloud: 'No local model storage' },
  { label: 'Paragraph-level editing', vox: 'Included with segment caching', cloud: 'Varies by platform' },
  { label: 'Open-source code', vox: 'Yes (MIT)', cloud: 'Usually proprietary' },
];

export const SavingsCalculator: React.FC = () => {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [monthly, setMonthly] = useState<number>(CURRENCIES.USD.defaultMonthly);

  const meta = CURRENCIES[currency];
  const safeMonthly = Number.isFinite(monthly) && monthly >= 0 ? monthly : 0;

  const formatAmount = (value: number) =>
    `${meta.symbol}${Math.round(value).toLocaleString('en-US')}`;

  const periods = [
    { label: '3 months', months: 3 },
    { label: '6 months', months: 6 },
    { label: '12 months', months: 12 },
    { label: '3 years', months: 36 },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Fair Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary/90 lg:col-span-7">
        <div className="border-b border-line-subtle bg-bg-primary/50 px-5 py-4">
          <h3 className="font-display text-lg font-semibold text-ink-primary">
            Local narration vs. typical cloud subscriptions
          </h3>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Cloud services can excel on thin laptops or zero-setup devices. Local tools trade disk space and hardware for
            zero recurring fees and offline control.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-line-subtle font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Aspect</th>
                <th className="px-4 py-3 text-accent-cyan">FreeTextToSpeech (Local)</th>
                <th className="px-5 py-3">Typical Cloud Service</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <td className="px-5 py-3 font-medium text-ink-primary">{row.label}</td>
                  <td className="px-4 py-3 text-accent-success">
                    <span className="inline-flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{row.vox}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">
                    <span className="inline-flex items-start gap-1.5">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <span>{row.cloud}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Calculator */}
      <div className="surface-panel flex flex-col justify-between border-line-strong p-6 lg:col-span-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-accent-violet">
            <Calculator className="h-4 w-4" />
            Subscription Estimator
          </div>
          <h3 className="mt-2 font-display text-xl font-bold text-ink-primary">
            Estimate recurring voice-tool spend
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Enter what you currently pay (or expect to pay) each month for a cloud voice-generation subscription.
          </p>

          <div className="mt-5 flex gap-1.5">
            {(['USD', 'INR', 'EUR', 'GBP'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setCurrency(code);
                  setMonthly(CURRENCIES[code].defaultMonthly);
                }}
                className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-semibold transition-all ${
                  currency === code
                    ? 'border-accent-cyan/70 bg-accent-cyan/15 text-accent-cyan'
                    : 'border-line-subtle bg-bg-primary text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <label htmlFor="monthly-sub-cost" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Monthly subscription cost ({meta.symbol})
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-line-strong bg-bg-primary px-3.5 py-2.5">
              <span className="font-mono text-sm font-semibold text-accent-cyan">{meta.symbol}</span>
              <input
                id="monthly-sub-cost"
                type="number"
                min={0}
                step={meta.step}
                value={monthly}
                onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-transparent font-mono text-base font-semibold text-ink-primary focus:outline-none"
              />
              <span className="shrink-0 font-mono text-xs text-ink-muted">/ mo</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {periods.map((p) => (
              <div
                key={p.label}
                className={`rounded-xl border p-3.5 ${
                  p.months === 36
                    ? 'border-accent-purple/60 bg-accent-purple/12'
                    : 'border-line-subtle bg-bg-primary/60'
                }`}
              >
                <div className="font-mono text-[11px] text-ink-muted">{p.label}</div>
                <div className="mt-1 font-display text-xl font-bold text-ink-primary">
                  {formatAmount(safeMonthly * p.months)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-[11px] leading-relaxed text-ink-muted">
          No exchange-rate APIs used. Electricity, existing PC hardware, and optional paid cloud casting/API features are
          excluded from this simple estimate.
        </p>
      </div>
    </div>
  );
};
