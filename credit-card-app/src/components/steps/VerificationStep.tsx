import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import type { CardProduct, IdType, VerificationInfo } from '../../../shared/types.ts';

interface VerificationStepProps {
  data: VerificationInfo;
  selectedCard: CardProduct;
  onChange: (updated: VerificationInfo) => void;
  onBack: () => void;
  onNext: () => void;
}

export function VerificationStep({
  data,
  selectedCard,
  onChange,
  onBack,
  onNext,
}: VerificationStepProps) {
  const [showSsn, setShowSsn] = useState(false);
  const [showSchumer, setShowSchumer] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateField<K extends keyof VerificationInfo>(
    key: K,
    value: VerificationInfo[K],
  ) {
    onChange({ ...data, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const digits = data.ssnInput.replace(/\D/g, '');
    if (digits.length !== 4 && digits.length !== 9) {
      nextErrors.ssnInput = 'Enter the last 4 digits or full 9-digit SSN/TIN';
    }
    if (!data.idNumber.trim() || data.idNumber.trim().length < 4) {
      nextErrors.idNumber = 'Enter a valid government ID number';
    }
    if (!data.consentElectronic) {
      nextErrors.consentElectronic = 'Electronic disclosure consent is required';
    }
    if (!data.agreeTerms) {
      nextErrors.agreeTerms = 'You must agree to the Cardholder Agreement & Schumer Box';
    }
    if (!data.certifyAccuracy) {
      nextErrors.certifyAccuracy = 'Please certify your application details';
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
          Identity verification &amp; disclosures
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Federal banking regulations require identity verification before credit issuance.
        </p>
      </div>

      {/* Security & ID */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 rounded-xl bg-emerald-50/80 p-3.5 text-xs text-emerald-950">
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <p>
              <strong>Privacy safeguard:</strong> Your full SSN is never stored in plain
              text. Only a masked format (<span className="font-mono-code">***-**-1234</span>)
              is retained in your application record.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              SSN or TIN (4 or 9 digits) *
            </label>
            <div className="relative mt-1.5">
              <input
                type={showSsn ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={11}
                value={data.ssnInput}
                onChange={(e) => updateField('ssnInput', e.target.value)}
                placeholder="•••-••-6789 or 6789"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-10 font-mono-code text-sm focus:border-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowSsn((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showSsn ? 'Hide SSN' : 'Show SSN'}
              >
                {showSsn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.ssnInput && (
              <p className="mt-1 text-xs text-rose-600">{errors.ssnInput}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Government ID Type
            </label>
            <select
              value={data.idType}
              onChange={(e) => updateField('idType', e.target.value as IdType)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="drivers_license">Driver&apos;s License</option>
              <option value="passport">US Passport</option>
              <option value="state_id">State ID Card</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              ID Number *
            </label>
            <input
              type="text"
              value={data.idNumber}
              onChange={(e) => updateField('idNumber', e.target.value)}
              placeholder="D9928371"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono-code text-sm uppercase focus:border-slate-900 focus:outline-none"
            />
            {errors.idNumber && (
              <p className="mt-1 text-xs text-rose-600">{errors.idNumber}</p>
            )}
          </div>
        </div>
      </div>

      {/* Schumer Box Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSchumer((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50 cursor-pointer"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Rates &amp; Fees Summary (Schumer Box) — {selectedCard.name}
            </h3>
            <p className="text-xs text-slate-500">
              Review APRs, grace period, and fee schedule before consenting
            </p>
          </div>
          {showSchumer ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showSchumer && (
          <div className="border-t border-slate-200 bg-slate-50/70 p-5 text-xs">
            <dl className="divide-y divide-slate-200">
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-slate-700">Purchase APR</dt>
                <dd className="col-span-2 text-slate-700">
                  {selectedCard.introAprMonths > 0
                    ? `${selectedCard.introAprRate}% Intro APR for ${selectedCard.introAprMonths} months, then `
                    : ''}
                  <strong className="font-mono-code">
                    {selectedCard.aprMin}% to {selectedCard.aprMax}%
                  </strong>{' '}
                  variable APR based on creditworthiness.
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-slate-700">Annual Fee</dt>
                <dd className="col-span-2 font-mono-code text-slate-900">
                  ${selectedCard.annualFee}.00
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-slate-700">Foreign Transactions</dt>
                <dd className="col-span-2 text-slate-700">None ($0)</dd>
              </div>
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-slate-700">Late / Returned Payment</dt>
                <dd className="col-span-2 text-slate-700">Up to $40</dd>
              </div>
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-slate-700">Paying Interest</dt>
                <dd className="col-span-2 text-slate-700">
                  Minimum 25-day grace period on new purchases when balance is paid in full.
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {/* Consents */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3.5">
        <h3 className="text-sm font-semibold text-slate-900">Preferences &amp; Consent</h3>

        <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={data.paperlessStatements}
            onChange={(e) => updateField('paperlessStatements', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
          />
          <span>
            Enroll in <strong>paperless monthly statements</strong> and digital tax/rewards
            notices (recommended).
          </span>
        </label>

        <div>
          <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={data.consentElectronic}
              onChange={(e) => updateField('consentElectronic', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>
              <strong>E-SIGN Disclosure Consent *:</strong> I consent to receive credit
              disclosures, agreements, and account communications electronically.
            </span>
          </label>
          {errors.consentElectronic && (
            <p className="ml-7 mt-1 text-xs text-rose-600">{errors.consentElectronic}</p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={data.agreeTerms}
              onChange={(e) => updateField('agreeTerms', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>
              <strong>Cardholder Agreement &amp; Credit Inquiry *:</strong> I authorize
              Aurelia Financial to verify my information, evaluate my creditworthiness, and
              open an account under the terms above.
            </span>
          </label>
          {errors.agreeTerms && (
            <p className="ml-7 mt-1 text-xs text-rose-600">{errors.agreeTerms}</p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={data.certifyAccuracy}
              onChange={(e) => updateField('certifyAccuracy', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>
              <strong>Accuracy Certification *:</strong> I certify that all income,
              identity, and residency details provided in this application are accurate.
            </span>
          </label>
          {errors.certifyAccuracy && (
            <p className="ml-7 mt-1 text-xs text-rose-600">{errors.certifyAccuracy}</p>
          )}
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
          Review Application
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
