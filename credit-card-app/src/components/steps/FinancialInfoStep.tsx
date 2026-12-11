import { useState } from 'react';
import { ArrowLeft, ArrowRight, Gauge } from 'lucide-react';
import type {
  CreditScoreTier,
  EmploymentStatus,
  FinancialInfo,
} from '../../../shared/types.ts';

interface FinancialInfoStepProps {
  data: FinancialInfo;
  monthlyHousingPayment: number;
  onChange: (updated: FinancialInfo) => void;
  onBack: () => void;
  onNext: () => void;
}

const CREDIT_TIERS: Array<{
  id: CreditScoreTier;
  title: string;
  range: string;
  description: string;
}> = [
  {
    id: 'excellent',
    title: 'Excellent',
    range: '740 – 850',
    description: 'Strong history, low utilization',
  },
  {
    id: 'good',
    title: 'Good',
    range: '670 – 739',
    description: 'Reliable on-time payment record',
  },
  {
    id: 'fair',
    title: 'Fair',
    range: '580 – 669',
    description: 'Some limited or rebuilding history',
  },
  {
    id: 'building',
    title: 'Building',
    range: 'Under 580',
    description: 'New to credit or active recovery',
  },
];

export function FinancialInfoStep({
  data,
  monthlyHousingPayment,
  onChange,
  onBack,
  onNext,
}: FinancialInfoStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateField<K extends keyof FinancialInfo>(key: K, value: FinancialInfo[K]) {
    onChange({ ...data, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  const totalAnnual =
    (Number(data.annualIncome) || 0) + (Number(data.additionalIncome) || 0);
  const monthlyGross = totalAnnual > 0 ? totalAnnual / 12 : 0;
  const monthlyObligations =
    (Number(monthlyHousingPayment) || 0) + (Number(data.monthlyDebtPayments) || 0);
  const dtiPct =
    monthlyGross > 0 ? Math.min(100, Math.round((monthlyObligations / monthlyGross) * 100)) : 0;

  const needsEmployer =
    data.employmentStatus !== 'retired' && data.employmentStatus !== 'student';

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (needsEmployer && !data.employerName.trim()) {
      nextErrors.employerName = 'Employer or business name is required';
    }
    if (data.annualIncome === '' || Number(data.annualIncome) <= 0) {
      nextErrors.annualIncome = 'Annual gross income must be greater than $0';
    }
    if (data.monthlyDebtPayments !== '' && Number(data.monthlyDebtPayments) < 0) {
      nextErrors.monthlyDebtPayments = 'Monthly debt payments cannot be negative';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onNext();
  }

  return (
    <form onSubmit={handleContinue} className="space-y-6">
      <div>
        <h2 className="font-serif-display text-2xl text-slate-950 sm:text-3xl">
          Employment &amp; financial profile
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Used to calculate your credit line eligibility and personalized APR.
        </p>
      </div>

      {/* Employment */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Employment Details</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Employment Status
            </label>
            <select
              value={data.employmentStatus}
              onChange={(e) =>
                updateField('employmentStatus', e.target.value as EmploymentStatus)
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="full_time">Full-Time Employed</option>
              <option value="part_time">Part-Time Employed</option>
              <option value="self_employed">Self-Employed / Business Owner</option>
              <option value="student">Student</option>
              <option value="retired">Retired</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Years at Current Status
            </label>
            <input
              type="number"
              min={0}
              max={60}
              step={0.5}
              value={data.yearsEmployed}
              onChange={(e) =>
                updateField(
                  'yearsEmployed',
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="3"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {needsEmployer && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Employer / Business Name *
                </label>
                <input
                  type="text"
                  value={data.employerName}
                  onChange={(e) => updateField('employerName', e.target.value)}
                  placeholder="Northstar Labs"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
                {errors.employerName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.employerName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Job Title / Role
                </label>
                <input
                  type="text"
                  value={data.jobTitle}
                  onChange={(e) => updateField('jobTitle', e.target.value)}
                  placeholder="Senior Engineer"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Income & Obligations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Annual Income &amp; Monthly Obligations
        </h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Total Annual Gross Income ($) *
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={data.annualIncome}
              onChange={(e) =>
                updateField(
                  'annualIncome',
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="95000"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.annualIncome && (
              <p className="mt-1 text-xs text-rose-600">{errors.annualIncome}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Additional Household Income ($)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              value={data.additionalIncome}
              onChange={(e) =>
                updateField(
                  'additionalIncome',
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="0"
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
              value={data.monthlyDebtPayments}
              onChange={(e) =>
                updateField(
                  'monthlyDebtPayments',
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="350"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.monthlyDebtPayments && (
              <p className="mt-1 text-xs text-rose-600">{errors.monthlyDebtPayments}</p>
            )}
          </div>
        </div>

        {/* Live DTI Gauge */}
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-800">
              <Gauge className="h-4 w-4 text-slate-600" />
              <span>Estimated Debt-to-Income (DTI) Ratio</span>
            </div>
            <span
              className={`font-mono-code font-semibold ${
                dtiPct <= 35
                  ? 'text-emerald-700'
                  : dtiPct <= 45
                    ? 'text-amber-700'
                    : 'text-rose-700'
              }`}
            >
              {totalAnnual > 0 ? `${dtiPct}%` : '—'}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full transition-all duration-300 ${
                dtiPct <= 35
                  ? 'bg-emerald-500'
                  : dtiPct <= 45
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, dtiPct)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Includes your ${Number(monthlyHousingPayment || 0).toLocaleString()}/mo housing
            plus ${Number(data.monthlyDebtPayments || 0).toLocaleString()}/mo in other debt
            obligations. Under 36% is ideal for instant approval.
          </p>
        </div>
      </div>

      {/* Self-Assessed Credit Profile */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Self-Assessed Credit Score Range
          </h3>
          <p className="text-xs text-slate-500">
            Select the range that best reflects your current credit profile.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {CREDIT_TIERS.map((tier) => {
            const active = data.creditScoreTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => updateField('creditScoreTier', tier.id)}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{tier.title}</span>
                  <span
                    className={`font-mono-code text-xs ${
                      active ? 'text-amber-300' : 'text-slate-600'
                    }`}
                  >
                    {tier.range}
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {tier.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Continue to Verification
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
