import { ArrowLeft, CheckCircle2, Edit3, Loader2, ShieldCheck } from 'lucide-react';
import type { ApplicationFormData, CardProduct } from '../../../shared/types.ts';

interface ReviewStepProps {
  formData: ApplicationFormData;
  selectedCard: CardProduct;
  submitting: boolean;
  submitError: string | null;
  onEditStep: (step: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function ReviewStep({
  formData,
  selectedCard,
  submitting,
  submitError,
  onEditStep,
  onBack,
  onSubmit,
}: ReviewStepProps) {
  const { personal, financial, verification } = formData;
  const totalIncome =
    (Number(financial.annualIncome) || 0) + (Number(financial.additionalIncome) || 0);
  const monthlyObligations =
    (Number(personal.monthlyHousingPayment) || 0) +
    (Number(financial.monthlyDebtPayments) || 0);
  const dtiPct =
    totalIncome > 0
      ? Math.round((monthlyObligations / (totalIncome / 12)) * 100)
      : 0;

  const ssnDigits = verification.ssnInput.replace(/\D/g, '');
  const maskedSsn =
    ssnDigits.length >= 4
      ? `***-**-${ssnDigits.slice(-4)}`
      : verification.ssnMasked || 'Provided';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-display text-2xl text-slate-950 sm:text-3xl">
          Review &amp; submit your application
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Confirm every detail below before running instant underwriting.
        </p>
      </div>

      {/* Selected Card Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Selected Product</h3>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" /> Change Card
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5 text-sm">
          <div>
            <p className="font-semibold text-slate-900">{selectedCard.name}</p>
            <p className="text-xs text-slate-500">{selectedCard.rewardsHeadline}</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold text-slate-900">
              ${selectedCard.annualFee}/yr fee
            </p>
            <p className="font-mono-code text-slate-600">
              {selectedCard.aprMin}%–{selectedCard.aprMax}% APR
            </p>
          </div>
        </div>
      </div>

      {/* Personal Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Personal &amp; Housing</h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit
          </button>
        </div>
        <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Legal Name</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {personal.firstName} {personal.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Date of Birth</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{personal.dateOfBirth}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email &amp; Phone</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {personal.email} · {personal.phone}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Residential Address</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {personal.streetAddress}
              {personal.unit ? `, ${personal.unit}` : ''}, {personal.city},{' '}
              {personal.state} {personal.zipCode}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Housing</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-900">
              {personal.housingStatus} (${Number(personal.monthlyHousingPayment || 0).toLocaleString()}/mo)
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Residency</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{personal.citizenship}</dd>
          </div>
        </dl>
      </div>

      {/* Financial Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Employment &amp; Financials
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit
          </button>
        </div>
        <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Employment</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-900">
              {financial.employmentStatus.replace('_', ' ')}
              {financial.employerName ? ` at ${financial.employerName}` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Total Annual Income</dt>
            <dd className="mt-0.5 font-mono-code font-semibold text-slate-900">
              ${totalIncome.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Credit Standing</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-900">
              {financial.creditScoreTier}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Estimated DTI Ratio</dt>
            <dd className="mt-0.5 font-mono-code font-medium text-slate-900">{dtiPct}%</dd>
          </div>
        </dl>
      </div>

      {/* Verification */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Verification &amp; Consents
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(4)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-6 text-xs text-slate-700">
          <span>
            SSN/TIN: <strong className="font-mono-code">{maskedSsn}</strong>
          </span>
          <span>
            ID: <strong className="font-mono-code uppercase">{verification.idNumber}</strong>
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" /> All disclosures accepted
          </span>
        </div>
      </div>

      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <strong>Submission check:</strong> {submitError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Running Underwriting...
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              Submit Application
            </>
          )}
        </button>
      </div>
    </div>
  );
}
