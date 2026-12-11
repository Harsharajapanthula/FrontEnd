export type CreditScoreTier = 'excellent' | 'good' | 'fair' | 'building';
export type EmploymentStatus = 'full_time' | 'part_time' | 'self_employed' | 'student' | 'retired';
export type HousingStatus = 'own' | 'rent' | 'other';
export type ApplicationStatus = 'DRAFT' | 'APPROVED' | 'MANUAL_REVIEW' | 'DECLINED';
export type IdType = 'drivers_license' | 'passport' | 'state_id';

export interface RewardRate {
  category: string;
  rate: string;
}

export interface CardProduct {
  id: string;
  name: string;
  tagline: string;
  network: 'Visa Signature' | 'Visa Infinite' | 'Mastercard World';
  tierLabel: string;
  annualFee: number;
  aprMin: number;
  aprMax: number;
  introAprMonths: number;
  introAprRate: number;
  welcomeBonusTitle: string;
  welcomeBonusDetail: string;
  rewardsHeadline: string;
  rewardsBreakdown: RewardRate[];
  minCreditTier: CreditScoreTier;
  minIncome: number;
  creditLimitMin: number;
  creditLimitMax: number;
  perks: string[];
  recommendedFor: string;
  material: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  citizenship: string;
  streetAddress: string;
  unit: string;
  city: string;
  state: string;
  zipCode: string;
  housingStatus: HousingStatus;
  monthlyHousingPayment: number | '';
}

export interface FinancialInfo {
  employmentStatus: EmploymentStatus;
  employerName: string;
  jobTitle: string;
  yearsEmployed: number | '';
  annualIncome: number | '';
  additionalIncome: number | '';
  monthlyDebtPayments: number | '';
  creditScoreTier: CreditScoreTier;
}

export interface VerificationInfo {
  ssnInput: string;
  ssnMasked?: string;
  idType: IdType;
  idNumber: string;
  paperlessStatements: boolean;
  consentElectronic: boolean;
  agreeTerms: boolean;
  certifyAccuracy: boolean;
}

export interface ApplicationFormData {
  cardId: string;
  personal: PersonalInfo;
  financial: FinancialInfo;
  verification: VerificationInfo;
}

export interface VirtualCardDetails {
  maskedNumber: string;
  last4: string;
  fullNumberDemo: string;
  expiry: string;
  cvvDemo: string;
  cardholderName: string;
  network: string;
}

export interface UnderwritingDecision {
  status: 'APPROVED' | 'MANUAL_REVIEW' | 'DECLINED';
  decisionDate: string;
  approvedLimit?: number;
  approvedApr?: number;
  introAprMonths?: number;
  dtiRatio: number;
  summary: string;
  reasons: string[];
  recommendedCardId?: string;
  virtualCard?: VirtualCardDetails;
}

export interface ApplicationRecord {
  referenceId: string;
  status: ApplicationStatus;
  currentStep: number;
  formData: ApplicationFormData;
  decision?: UnderwritingDecision;
  createdAt: string;
  updatedAt: string;
}

export interface PrequalifyRequest {
  annualIncome: number;
  additionalIncome?: number;
  monthlyHousingPayment: number;
  monthlyDebtPayments?: number;
  creditScoreTier: CreditScoreTier;
  requestedCardId?: string;
}

export interface PrequalifyCardMatch {
  cardId: string;
  cardName: string;
  eligible: boolean;
  likelihood: 'High' | 'Moderate' | 'Low';
  estimatedLimitRange: string;
  estimatedApr: string;
  note: string;
}

export interface PrequalifyResult {
  dtiRatio: number;
  totalIncome: number;
  matches: PrequalifyCardMatch[];
  softPullNotice: string;
}
