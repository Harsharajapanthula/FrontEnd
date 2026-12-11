import { Wifi } from 'lucide-react';
import type { CardProduct, VirtualCardDetails } from '../../shared/types.ts';

interface CardVisualProps {
  card: CardProduct;
  cardholderName?: string;
  virtualCard?: VirtualCardDetails;
  revealDetails?: boolean;
  compact?: boolean;
}

const CARD_THEMES: Record<
  string,
  {
    surface: string;
    border: string;
    accentText: string;
    chip: string;
    badge: string;
  }
> = {
  'aurelia-essential': {
    surface:
      'bg-gradient-to-br from-teal-900 via-slate-900 to-cyan-950 text-white',
    border: 'border-teal-400/25',
    accentText: 'text-teal-200',
    chip: 'from-teal-100 to-cyan-200',
    badge: 'bg-teal-400/15 text-teal-100 border-teal-300/30',
  },
  'aurelia-rewards': {
    surface:
      'bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-900 text-white',
    border: 'border-indigo-300/25',
    accentText: 'text-indigo-200',
    chip: 'from-slate-200 to-zinc-300',
    badge: 'bg-indigo-400/15 text-indigo-100 border-indigo-300/30',
  },
  'aurelia-reserve': {
    surface:
      'bg-gradient-to-br from-zinc-950 via-neutral-900 to-stone-950 text-amber-50',
    border: 'border-amber-400/35',
    accentText: 'text-amber-300',
    chip: 'from-amber-200 via-yellow-300 to-amber-500',
    badge: 'bg-amber-400/15 text-amber-200 border-amber-400/35',
  },
};

export function CardVisual({
  card,
  cardholderName,
  virtualCard,
  revealDetails = false,
  compact = false,
}: CardVisualProps) {
  const theme = CARD_THEMES[card.id] ?? CARD_THEMES['aurelia-essential'];
  const displayName = (
    virtualCard?.cardholderName ||
    cardholderName?.trim() ||
    'YOUR NAME HERE'
  ).toUpperCase();

  const cardNumber = virtualCard
    ? revealDetails
      ? virtualCard.fullNumberDemo
      : virtualCard.maskedNumber
    : '•••• •••• •••• ••••';

  const expiry = virtualCard ? (revealDetails ? virtualCard.expiry : '••/••') : 'MM/YY';
  const cvv = virtualCard ? (revealDetails ? virtualCard.cvvDemo : '•••') : '•••';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border shadow-xl transition-transform duration-300 hover:-translate-y-0.5 ${theme.surface} ${theme.border} ${
        compact ? 'p-4' : 'p-6'
      } aspect-[1.586/1] flex flex-col justify-between select-none`}
    >
      {/* Subtle geometric metallic sheen */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-white/10 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-amber-300/10 blur-2xl"
        aria-hidden="true"
      />

      {/* Top Row: Brand & Contactless */}
      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/65">
            Aurelia Financial
          </p>
          <p className={`mt-0.5 font-semibold tracking-tight ${compact ? 'text-sm' : 'text-base'}`}>
            {card.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${theme.badge}`}
          >
            {card.tierLabel}
          </span>
          <Wifi className="h-4 w-4 rotate-90 text-white/60" />
        </div>
      </div>

      {/* Middle Row: EMV Chip & Number */}
      <div className="relative my-auto space-y-2.5 pt-2">
        <div className="flex items-center gap-3">
          <div
            className={`h-7 w-10 rounded-md bg-gradient-to-br ${theme.chip} opacity-90 shadow-inner ring-1 ring-black/20`}
          >
            <div className="grid h-full w-full grid-cols-3 gap-px p-1 opacity-40">
              <div className="rounded-[1px] border border-black/40" />
              <div className="rounded-[1px] border border-black/40" />
              <div className="rounded-[1px] border border-black/40" />
            </div>
          </div>
          {virtualCard && (
            <span className="rounded bg-emerald-400/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
              Virtual Card Active
            </span>
          )}
        </div>

        <p
          className={`font-mono-code tracking-[0.16em] text-white/95 ${
            compact ? 'text-sm' : 'text-base sm:text-lg'
          }`}
        >
          {cardNumber}
        </p>
      </div>

      {/* Bottom Row: Cardholder & Expiry / Network */}
      <div className="relative flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.18em] text-white/55">
            Cardholder
          </p>
          <p className="truncate font-mono-code text-xs font-medium tracking-wider text-white/95 sm:text-sm">
            {displayName}
          </p>
        </div>

        <div className="flex items-end gap-4 shrink-0">
          {virtualCard && (
            <>
              <div>
                <p className="text-[9px] uppercase tracking-[0.15em] text-white/55">Exp</p>
                <p className="font-mono-code text-xs text-white/90">{expiry}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.15em] text-white/55">CVV</p>
                <p className="font-mono-code text-xs text-white/90">{cvv}</p>
              </div>
            </>
          )}
          <div className="text-right">
            <p className={`text-[11px] font-semibold tracking-wide ${theme.accentText}`}>
              {card.network}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
