import { ArrowRight, Check, Sparkles, Star } from 'lucide-react';
import type { CardProduct } from '../../../shared/types.ts';
import { CardVisual } from '../CardVisual.tsx';

interface CardSelectionStepProps {
  cards: CardProduct[];
  selectedCardId: string;
  onSelectCard: (cardId: string) => void;
  onContinue: () => void;
  onOpenPrequalify: () => void;
}

export function CardSelectionStep({
  cards,
  selectedCardId,
  onSelectCard,
  onContinue,
  onOpenPrequalify,
}: CardSelectionStepProps) {
  const selectedCard = cards.find((c) => c.id === selectedCardId) ?? cards[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
            <Star className="h-3.5 w-3.5 fill-amber-600 text-amber-600" />
            Instant Digital Issuance Available
          </span>
          <h1 className="mt-3 font-serif-display text-3xl tracking-tight text-slate-950 sm:text-4xl">
            Choose the card built for your momentum.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Compare rewards, annual fees, and APR ranges side-by-side. Complete your
            application in under 3 minutes with instant underwriting decisioning.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPrequalify}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-xs hover:border-slate-400 hover:bg-slate-50 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-amber-600" />
          Check Pre-Qualification
        </button>
      </div>

      {/* Card Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {cards.map((card) => {
          const isSelected = card.id === selectedCardId;
          return (
            <div
              key={card.id}
              onClick={() => onSelectCard(card.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCard(card.id);
                }
              }}
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all cursor-pointer ${
                isSelected
                  ? 'border-slate-950 ring-2 ring-slate-950/10 shadow-lg'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="space-y-5">
                <CardVisual card={card} compact />

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-slate-900">{card.name}</h2>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        <Check className="h-3 w-3" /> Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{card.tagline}</p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
                  <div>
                    <p className="text-slate-500">Annual Fee</p>
                    <p className="mt-0.5 text-base font-semibold text-slate-900">
                      ${card.annualFee}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Variable APR</p>
                    <p className="mt-0.5 font-mono-code text-sm font-semibold text-slate-900">
                      {card.aprMin}%–{card.aprMax}%
                    </p>
                  </div>
                  <div className="col-span-2 border-t border-slate-200/80 pt-2.5">
                    <p className="text-slate-500">Welcome Offer</p>
                    <p className="mt-0.5 font-semibold text-emerald-800">
                      {card.welcomeBonusTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {card.welcomeBonusDetail}
                    </p>
                  </div>
                </div>

                {/* Rewards Breakdown */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Rewards Structure
                  </p>
                  {card.rewardsBreakdown.map((r) => (
                    <div
                      key={r.category}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-600">{r.category}</span>
                      <span className="font-semibold text-slate-900">{r.rate}</span>
                    </div>
                  ))}
                </div>

                {/* Perks */}
                <ul className="space-y-2 border-t border-slate-100 pt-3">
                  {card.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2 text-xs text-slate-600"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Credit standing: <strong className="capitalize text-slate-700">{card.minCreditTier}+</strong></span>
                  <span>{card.material}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      {selectedCard && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Selected Card
            </p>
            <p className="mt-0.5 text-base font-semibold text-slate-900">
              {selectedCard.name}{' '}
              <span className="font-normal text-slate-500">
                · ${selectedCard.annualFee}/yr · {selectedCard.welcomeBonusTitle}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 sm:w-auto cursor-pointer"
          >
            Continue with {selectedCard.name}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
