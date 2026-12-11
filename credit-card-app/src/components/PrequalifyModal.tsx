import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';
import type {
  CreditScoreTier,
  PrequalifyRequest,
  PrequalifyResult,
} from '../../shared/types.ts';
import { runPrequalification } from '../api.ts';

interface PrequalifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyWithCard: (cardId: string, prefill: PrequalifyRequest) => void;
}

export function PrequalifyModal({
  isOpen,
  onClose,
  onApplyWithCard,
}: PrequalifyModalProps) {
  const [annualIncome, setAnnualIncome] = useState('78000');
  const [monthlyHousingPayment, setMonthlyHousingPayment] = useState('1650');
  const [monthlyDebtPayments, setMonthlyDebtPayments] = useState('350');
  const [creditScoreTier, setCreditScoreTier] = useState<CreditScoreTier>('good');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PrequalifyResult | null>(null);

  if (!isOpen) return null;

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload: PrequalifyRequest = {
        annualIncome: Number(annualIncome) || 0,
        monthlyHousingPayment: Number(monthlyHousingPayment) || 0,
        monthlyDebtPayments: Number(monthlyDebtPayments) || 0,
        creditScoreTier,
      };
      const res = await runPrequalification(payload);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check pre-qualification.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Instant Pre-Qualification Check
              </h2>
              <p className="text-xs text-slate-500">
                Soft-pull estimate — zero impact on your credit score
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <form onSubmit={handleCheck} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Annual Gross Income ($)
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Estimated Credit Score
              </label>
              <select
                value={creditScoreTier}
                onChange={(e) => setCreditScoreTier(e.target.value as CreditScoreTier)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="excellent">Excellent (740+)</option>
                <option value="good">Good (670–739)</option>
                <option value="fair">Fair (580–669)</option>
                <option value="building">Building (&lt;580)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Monthly Rent / Mortgage ($)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={monthlyHousingPayment}
                onChange={(e) => setMonthlyHousingPayment(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Other Monthly Debt Payments ($)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={monthlyDebtPayments}
                onChange={(e) => setMonthlyDebtPayments(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            {error && (
              <p className="sm:col-span-2 rounded-xl bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Encrypted soft eligibility simulation</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Analyzing...' : 'Check My Matches'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {result && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Personalized Card Matches
                </h3>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  Estimated DTI: {Math.round(result.dtiRatio * 100)}%
                </span>
              </div>

              <div className="space-y-3">
                {result.matches.map((match) => (
                  <div
                    key={match.cardId}
                    className={`rounded-xl border p-4 transition-colors ${
                      match.eligible
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {match.cardName}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              match.likelihood === 'High'
                                ? 'bg-emerald-100 text-emerald-800'
                                : match.likelihood === 'Moderate'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {match.eligible && <CheckCircle2 className="h-3 w-3" />}
                            {match.likelihood} Approval Odds
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{match.note}</p>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-700">
                          <span>
                            Est. Limit: <strong>{match.estimatedLimitRange}</strong>
                          </span>
                          <span>
                            Est. APR: <strong>{match.estimatedApr}</strong>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onApplyWithCard(match.cardId, {
                            annualIncome: Number(annualIncome) || 0,
                            monthlyHousingPayment: Number(monthlyHousingPayment) || 0,
                            monthlyDebtPayments: Number(monthlyDebtPayments) || 0,
                            creditScoreTier,
                          })
                        }
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Apply &amp; Prefill
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">{result.softPullNotice}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
