import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  RotateCcw,
  Smartphone,
  Wallet,
  XCircle,
} from 'lucide-react';
import type { ApplicationRecord, CardProduct } from '../../../shared/types.ts';
import { CardVisual } from '../CardVisual.tsx';

interface DecisionStepProps {
  record: ApplicationRecord;
  cards: CardProduct[];
  onStartNew: () => void;
  onApplyRecommended: (cardId: string) => void;
}

export function DecisionStep({
  record,
  cards,
  onStartNew,
  onApplyRecommended,
}: DecisionStepProps) {
  const [revealCard, setRevealCard] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [addedToWallet, setAddedToWallet] = useState(false);
  const [autopayEnabled, setAutopayEnabled] = useState(true);

  const decision = record.decision;
  const card = cards.find((c) => c.id === record.formData.cardId) ?? cards[0];
  const recommendedCard = decision?.recommendedCardId
    ? cards.find((c) => c.id === decision.recommendedCardId)
    : undefined;

  if (!decision) {
    return null;
  }

  function handleCopyCardNumber() {
    if (!decision?.virtualCard) return;
    navigator.clipboard?.writeText(decision.virtualCard.fullNumberDemo);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {decision.status === 'APPROVED' && (
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                  Instant Approval
                </span>
                <h2 className="mt-1.5 font-serif-display text-3xl text-slate-950">
                  Welcome to {card.name}, {record.formData.personal.firstName}!
                </h2>
                <p className="mt-1 text-sm text-slate-600">{decision.summary}</p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Reference ID
              </p>
              <p className="font-mono-code text-sm font-semibold text-slate-900">
                {record.referenceId}
              </p>
            </div>
          </div>

          {/* Approved Terms */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-100 bg-white p-4">
              <p className="text-xs text-slate-500">Approved Credit Limit</p>
              <p className="mt-1 font-mono-code text-2xl font-bold text-slate-950">
                ${(decision.approvedLimit ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-white p-4">
              <p className="text-xs text-slate-500">Ongoing Variable APR</p>
              <p className="mt-1 font-mono-code text-2xl font-bold text-slate-950">
                {decision.approvedApr?.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-white p-4">
              <p className="text-xs text-slate-500">Welcome Offer</p>
              <p className="mt-1 text-sm font-semibold text-emerald-800">
                {card.welcomeBonusTitle}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {decision.introAprMonths && decision.introAprMonths > 0
                  ? `0% intro APR for ${decision.introAprMonths} mos`
                  : card.network}
              </p>
            </div>
          </div>
        </div>
      )}

      {decision.status === 'MANUAL_REVIEW' && (
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
                  Under Specialist Review
                </span>
                <h2 className="mt-1.5 font-serif-display text-3xl text-slate-950">
                  Your application is in review
                </h2>
                <p className="mt-1 text-sm text-slate-600">{decision.summary}</p>
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Reference ID
              </p>
              <p className="font-mono-code text-sm font-semibold text-slate-900">
                {record.referenceId}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200/80 bg-white p-4">
            <p className="text-xs font-semibold text-slate-900">Review Factors</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {decision.reasons.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {decision.status === 'DECLINED' && (
        <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-slate-50 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm">
                <XCircle className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-800">
                  Application Not Approved
                </span>
                <h2 className="mt-1.5 font-serif-display text-3xl text-slate-950">
                  Decision for {card.name}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{decision.summary}</p>
              </div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Reference ID
              </p>
              <p className="font-mono-code text-sm font-semibold text-slate-900">
                {record.referenceId}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-rose-200/80 bg-white p-4">
            <p className="text-xs font-semibold text-slate-900">Adverse Action Reasons</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {decision.reasons.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-slate-500">
              Calculated DTI Ratio: {Math.round(decision.dtiRatio * 100)}%
            </p>
          </div>
        </div>
      )}

      {/* Virtual Card & Instant Onboarding for Approved */}
      {decision.status === 'APPROVED' && decision.virtualCard && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Your Instant Virtual Card
              </h3>
              <button
                type="button"
                onClick={() => setRevealCard((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {revealCard ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide Details
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Reveal Card Number
                  </>
                )}
              </button>
            </div>

            <CardVisual
              card={card}
              virtualCard={decision.virtualCard}
              revealDetails={revealCard}
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyCardNumber}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                {copiedNumber ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Number
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Virtual Card #
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAddedToWallet(true)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  addedToWallet
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                {addedToWallet ? 'Added to Digital Wallet' : 'Add to Apple / Google Pay'}
              </button>
            </div>
          </div>

          {/* Onboarding Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              First-Day Onboarding Setup
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-start gap-2.5">
                  <Smartphone className="mt-0.5 h-4 w-4 text-slate-700" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      Physical Card Shipping
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {card.material} card ships to {record.formData.personal.city},{' '}
                      {record.formData.personal.state} within 3–5 business days.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  Queued
                </span>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 cursor-pointer">
                <div>
                  <p className="font-semibold text-slate-900">
                    Statement Balance Autopay Reminder
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    Receive a reminder 5 days before your due date to avoid interest.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={autopayEnabled}
                  onChange={(e) => setAutopayEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900"
                />
              </label>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="font-semibold text-slate-900">Underwriting Summary</p>
                <ul className="mt-2 space-y-1 text-slate-600">
                  {decision.reasons.map((r) => (
                    <li key={r} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alternative Card Recommendation for Review / Decline */}
      {recommendedCard && decision.status !== 'APPROVED' && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Recommended Alternative
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {recommendedCard.name} — ${recommendedCard.annualFee}/yr ·{' '}
              {recommendedCard.rewardsHeadline}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Your financial profile is a strong match for this card tier.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplyRecommended(recommendedCard.id)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Start Application for {recommendedCard.name}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-slate-500">
          Decision saved to local SQLite under{' '}
          <span className="font-mono-code font-medium text-slate-700">
            {record.referenceId}
          </span>
          .
        </p>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Start New Application
        </button>
      </div>
    </div>
  );
}
