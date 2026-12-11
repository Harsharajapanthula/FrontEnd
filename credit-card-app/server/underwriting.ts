import type {
  ApplicationFormData,
  CardProduct,
  CreditScoreTier,
  PrequalifyCardMatch,
  PrequalifyRequest,
  PrequalifyResult,
  UnderwritingDecision,
  VirtualCardDetails,
} from '../shared/types.js';
import { CARD_PRODUCTS } from './cardsData.js';

const CREDIT_SCORE_RANK: Record<CreditScoreTier, number> = {
  building: 1,
  fair: 2,
  good: 3,
  excellent: 4,
};

const CREDIT_TIER_BASE_SCORE: Record<CreditScoreTier, number> = {
  building: 590,
  fair: 655,
  good: 715,
  excellent: 785,
};

export function maskSsn(rawInput: string): string {
  const digits = rawInput.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `***-**-${digits.slice(-4)}`;
  }
  return '***-**-0000';
}

export function sanitizeFormDataForStorage(formData: ApplicationFormData): ApplicationFormData {
  const rawSsn = formData.verification.ssnInput || '';
  const masked = formData.verification.ssnMasked || (rawSsn ? maskSsn(rawSsn) : '');

  return {
    ...formData,
    verification: {
      ...formData.verification,
      // Never persist full raw SSN; keep only masked representation and last 4
      ssnInput: rawSsn.replace(/\D/g, '').slice(-4),
      ssnMasked: masked,
    },
  };
}

export function calculateAge(dateOfBirth: string, referenceDate = new Date()): number | null {
  if (!dateOfBirth) return null;
  const parsed = new Date(`${dateOfBirth}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;

  let age = referenceDate.getUTCFullYear() - parsed.getUTCFullYear();
  const monthDiff = referenceDate.getUTCMonth() - parsed.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && referenceDate.getUTCDate() < parsed.getUTCDate())
  ) {
    age -= 1;
  }
  return age;
}

export function computeDtiRatio(
  annualIncome: number,
  additionalIncome: number,
  monthlyHousing: number,
  monthlyDebt: number,
): number {
  const totalAnnual = Math.max(0, annualIncome) + Math.max(0, additionalIncome);
  if (totalAnnual <= 0) return 1;
  const monthlyGross = totalAnnual / 12;
  const monthlyObligations = Math.max(0, monthlyHousing) + Math.max(0, monthlyDebt);
  return Math.round((monthlyObligations / monthlyGross) * 1000) / 1000;
}

function roundToNearestHundred(value: number): number {
  return Math.round(value / 100) * 100;
}

function computeCreditLimit(
  card: CardProduct,
  totalIncome: number,
  creditTier: CreditScoreTier,
  dtiRatio: number,
): number {
  const tierMultiplier: Record<CreditScoreTier, number> = {
    building: 0.06,
    fair: 0.1,
    good: 0.18,
    excellent: 0.26,
  };
  const dtiPenalty = dtiRatio > 0.36 ? 0.72 : dtiRatio > 0.28 ? 0.88 : 1;
  const rawLimit = totalIncome * tierMultiplier[creditTier] * dtiPenalty;
  const clamped = Math.max(card.creditLimitMin, Math.min(card.creditLimitMax, rawLimit));
  return roundToNearestHundred(clamped);
}

function computeApr(card: CardProduct, creditTier: CreditScoreTier, dtiRatio: number): number {
  const spread = card.aprMax - card.aprMin;
  const tierFactor: Record<CreditScoreTier, number> = {
    excellent: 0.12,
    good: 0.42,
    fair: 0.78,
    building: 0.96,
  };
  const dtiBump = dtiRatio > 0.35 ? 0.08 : 0;
  const factor = Math.min(1, tierFactor[creditTier] + dtiBump);
  return Math.round((card.aprMin + spread * factor) * 100) / 100;
}

function generateVirtualCard(
  card: CardProduct,
  firstName: string,
  lastName: string,
  seedString: string,
): VirtualCardDetails {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash * 31 + seedString.charCodeAt(i)) >>> 0;
  }
  const prefix = card.network.startsWith('Visa') ? '4532' : '5412';
  const block2 = String(1000 + (hash % 8999));
  const block3 = String(1000 + ((hash >> 4) % 8999));
  const last4 = String(1000 + ((hash >> 8) % 8999));
  const fullNumberDemo = `${prefix} ${block2} ${block3} ${last4}`;
  const maskedNumber = `•••• •••• •••• ${last4}`;

  const now = new Date();
  const expMonth = String(((now.getMonth() + 1 + (hash % 11)) % 12) + 1).padStart(2, '0');
  const expYear = String((now.getFullYear() + 4) % 100).padStart(2, '0');
  const cvvDemo = String(100 + (hash % 899));

  return {
    maskedNumber,
    last4,
    fullNumberDemo,
    expiry: `${expMonth}/${expYear}`,
    cvvDemo,
    cardholderName: `${firstName} ${lastName}`.trim().toUpperCase(),
    network: card.network,
  };
}

export function validateApplicationForSubmission(formData: ApplicationFormData): string[] {
  const errors: string[] = [];
  const card = CARD_PRODUCTS.find((c) => c.id === formData.cardId);
  if (!card) {
    errors.push('Please select a valid credit card product.');
  }

  const p = formData.personal;
  if (!p.firstName.trim()) errors.push('First name is required.');
  if (!p.lastName.trim()) errors.push('Last name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (p.phone.replace(/\D/g, '').length < 10) {
    errors.push('A valid 10-digit phone number is required.');
  }
  const age = calculateAge(p.dateOfBirth);
  if (age === null) {
    errors.push('A valid date of birth is required.');
  } else if (age < 18) {
    errors.push('Applicant must be at least 18 years old.');
  }
  if (!p.streetAddress.trim() || !p.city.trim() || !p.state.trim()) {
    errors.push('Complete residential street address, city, and state are required.');
  }
  if (!/^\d{5}(-\d{4})?$/.test(p.zipCode.trim())) {
    errors.push('A valid 5-digit ZIP code is required.');
  }
  if (p.monthlyHousingPayment === '' || Number(p.monthlyHousingPayment) < 0) {
    errors.push('Monthly housing payment is required (enter 0 if none).');
  }

  const f = formData.financial;
  if (f.annualIncome === '' || Number(f.annualIncome) <= 0) {
    errors.push('Annual gross income must be greater than $0.');
  }
  if (f.employmentStatus !== 'retired' && f.employmentStatus !== 'student' && !f.employerName.trim()) {
    errors.push('Employer or business name is required for your employment status.');
  }

  const v = formData.verification;
  const ssnDigits = (v.ssnInput || '').replace(/\D/g, '');
  if (ssnDigits.length !== 4 && ssnDigits.length !== 9) {
    errors.push('Enter either the last 4 digits or full 9 digits of your SSN/TIN.');
  }
  if (!v.idNumber.trim() || v.idNumber.trim().length < 4) {
    errors.push('Government ID number is required.');
  }
  if (!v.consentElectronic || !v.agreeTerms || !v.certifyAccuracy) {
    errors.push('You must accept all required electronic consent and cardholder terms.');
  }

  return errors;
}

export function evaluatePrequalification(
  input: PrequalifyRequest,
  cards: CardProduct[] = CARD_PRODUCTS,
): PrequalifyResult {
  const annual = Math.max(0, Number(input.annualIncome) || 0);
  const additional = Math.max(0, Number(input.additionalIncome) || 0);
  const totalIncome = annual + additional;
  const housing = Math.max(0, Number(input.monthlyHousingPayment) || 0);
  const debt = Math.max(0, Number(input.monthlyDebtPayments) || 0);
  const dtiRatio = computeDtiRatio(annual, additional, housing, debt);
  const userRank = CREDIT_SCORE_RANK[input.creditScoreTier];

  const matches: PrequalifyCardMatch[] = cards.map((card) => {
    const requiredRank = CREDIT_SCORE_RANK[card.minCreditTier];
    const meetsCredit = userRank >= requiredRank;
    const meetsIncome = totalIncome >= card.minIncome;
    const healthyDti = dtiRatio <= 0.42;
    const eligible = meetsCredit && meetsIncome && healthyDti;

    let likelihood: 'High' | 'Moderate' | 'Low' = 'Low';
    if (eligible && dtiRatio <= 0.32 && userRank > requiredRank) {
      likelihood = 'High';
    } else if (eligible || (userRank >= requiredRank - 1 && totalIncome >= card.minIncome * 0.85 && dtiRatio <= 0.45)) {
      likelihood = 'Moderate';
    }

    const estMid = computeCreditLimit(card, totalIncome, input.creditScoreTier, dtiRatio);
    const estLow = Math.max(card.creditLimitMin, roundToNearestHundred(estMid * 0.8));
    const estHigh = Math.min(card.creditLimitMax, roundToNearestHundred(estMid * 1.2));
    const estApr = computeApr(card, input.creditScoreTier, dtiRatio);

    let note = 'Matches your income and credit profile.';
    if (!meetsCredit) {
      note = `Typically requires ${card.minCreditTier} or better credit.`;
    } else if (!meetsIncome) {
      note = `Typically requires $${card.minIncome.toLocaleString()}+ annual income.`;
    } else if (!healthyDti) {
      note = 'Elevated debt-to-income ratio may limit approval.';
    }

    return {
      cardId: card.id,
      cardName: card.name,
      eligible,
      likelihood,
      estimatedLimitRange: `$${estLow.toLocaleString()} – $${estHigh.toLocaleString()}`,
      estimatedApr: `${estApr.toFixed(2)}%`,
      note,
    };
  });

  return {
    dtiRatio,
    totalIncome,
    matches,
    softPullNotice:
      'Pre-qualification uses a soft inquiry simulation and does not impact your credit score.',
  };
}

export function evaluateUnderwriting(
  referenceId: string,
  formData: ApplicationFormData,
  cards: CardProduct[] = CARD_PRODUCTS,
): UnderwritingDecision {
  const card = cards.find((c) => c.id === formData.cardId) ?? cards[0];
  const annual = Math.max(0, Number(formData.financial.annualIncome) || 0);
  const additional = Math.max(0, Number(formData.financial.additionalIncome) || 0);
  const totalIncome = annual + additional;
  const housing = Math.max(0, Number(formData.personal.monthlyHousingPayment) || 0);
  const debt = Math.max(0, Number(formData.financial.monthlyDebtPayments) || 0);
  const dtiRatio = computeDtiRatio(annual, additional, housing, debt);

  const userRank = CREDIT_SCORE_RANK[formData.financial.creditScoreTier];
  const requiredRank = CREDIT_SCORE_RANK[card.minCreditTier];
  const simulatedScore = CREDIT_TIER_BASE_SCORE[formData.financial.creditScoreTier];
  const age = calculateAge(formData.personal.dateOfBirth) ?? 0;

  const reasons: string[] = [];

  if (age < 18) {
    return {
      status: 'DECLINED',
      decisionDate: new Date().toISOString(),
      dtiRatio,
      summary: 'Application declined because minimum age eligibility (18+) was not met.',
      reasons: ['Applicant must be at least 18 years of age at the time of application.'],
    };
  }

  // Hard decline criteria
  if (dtiRatio > 0.55) {
    reasons.push(
      `Debt-to-income ratio (${Math.round(dtiRatio * 100)}%) exceeds our maximum 55% underwriting threshold.`,
    );
  }
  if (totalIncome < 14000) {
    reasons.push('Verified gross annual income is below the minimum $14,000 card program threshold.');
  }
  if (userRank < requiredRank - 1) {
    reasons.push(
      `${card.name} requires ${card.minCreditTier} or higher credit standing (profile indicates ${formData.financial.creditScoreTier}).`,
    );
  }

  if (reasons.length > 0) {
    const alternative = cards.find((c) => c.id === 'aurelia-essential');
    return {
      status: 'DECLINED',
      decisionDate: new Date().toISOString(),
      dtiRatio,
      summary: `We could not approve your application for ${card.name} at this time.`,
      reasons,
      recommendedCardId:
        alternative && alternative.id !== card.id && totalIncome >= alternative.minIncome && dtiRatio <= 0.55
          ? alternative.id
          : undefined,
    };
  }

  // Manual review criteria (borderline income, credit tier, or elevated DTI)
  const borderlineCredit = userRank < requiredRank;
  const borderlineIncome = totalIncome < card.minIncome;
  const borderlineDti = dtiRatio > 0.42;
  const highIncomeReview = totalIncome >= 450000;

  if (borderlineCredit || borderlineIncome || borderlineDti || highIncomeReview) {
    if (borderlineCredit) {
      reasons.push(`Credit profile (${formData.financial.creditScoreTier}) requires secondary bureau verification for ${card.name}.`);
    }
    if (borderlineIncome) {
      reasons.push(`Income ($${totalIncome.toLocaleString()}) is slightly below the standard $${card.minIncome.toLocaleString()} automatic threshold for this tier.`);
    }
    if (borderlineDti) {
      reasons.push(`Debt-to-income ratio (${Math.round(dtiRatio * 100)}%) is elevated and requires income verification.`);
    }
    if (highIncomeReview) {
      reasons.push('High-income verification check triggered for premium credit line assignment.');
    }

    const fallbackCard = [...cards]
      .reverse()
      .find(
        (c) =>
          c.id !== card.id &&
          CREDIT_SCORE_RANK[c.minCreditTier] <= userRank &&
          totalIncome >= c.minIncome,
      );

    return {
      status: 'MANUAL_REVIEW',
      decisionDate: new Date().toISOString(),
      dtiRatio,
      summary: `Your ${card.name} application is queued for specialist review (typically 1–2 business days).`,
      reasons,
      recommendedCardId: fallbackCard?.id,
    };
  }

  // Instant approval!
  const approvedLimit = computeCreditLimit(
    card,
    totalIncome,
    formData.financial.creditScoreTier,
    dtiRatio,
  );
  const approvedApr = computeApr(card, formData.financial.creditScoreTier, dtiRatio);
  const virtualCard = generateVirtualCard(
    card,
    formData.personal.firstName,
    formData.personal.lastName,
    `${referenceId}:${card.id}:${simulatedScore}`,
  );

  return {
    status: 'APPROVED',
    decisionDate: new Date().toISOString(),
    approvedLimit,
    approvedApr,
    introAprMonths: card.introAprMonths,
    dtiRatio,
    summary: `Congratulations! Your ${card.name} has been instantly approved.`,
    reasons: [
      `Strong debt-to-income ratio (${Math.round(dtiRatio * 100)}%)`,
      `Meets ${card.name} income and credit tier requirements`,
      'Digital virtual card provisioned for immediate online & wallet use',
    ],
    virtualCard,
  };
}
