import assert from 'node:assert/strict';
import test from 'node:test';
import type { ApplicationFormData } from '../shared/types.js';
import {
  evaluatePrequalification,
  evaluateUnderwriting,
  maskSsn,
  sanitizeFormDataForStorage,
  validateApplicationForSubmission,
} from './underwriting.js';

function createBaseApplication(overrides?: Partial<ApplicationFormData>): ApplicationFormData {
  return {
    cardId: 'aurelia-rewards',
    personal: {
      firstName: 'Maya',
      lastName: 'Lin',
      email: 'maya.lin@example.com',
      phone: '4155550199',
      dateOfBirth: '1993-05-14',
      citizenship: 'US Citizen',
      streetAddress: '450 Mission St',
      unit: 'Apt 12B',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      housingStatus: 'rent',
      monthlyHousingPayment: 2200,
    },
    financial: {
      employmentStatus: 'full_time',
      employerName: 'Northstar Labs',
      jobTitle: 'Product Designer',
      yearsEmployed: 4,
      annualIncome: 115000,
      additionalIncome: 5000,
      monthlyDebtPayments: 400,
      creditScoreTier: 'excellent',
    },
    verification: {
      ssnInput: '123456789',
      idType: 'drivers_license',
      idNumber: 'D9928371',
      paperlessStatements: true,
      consentElectronic: true,
      agreeTerms: true,
      certifyAccuracy: true,
    },
    ...overrides,
  };
}

test('maskSsn and sanitizeFormDataForStorage never persist full SSN', () => {
  assert.equal(maskSsn('123-45-6789'), '***-**-6789');
  const form = createBaseApplication();
  const sanitized = sanitizeFormDataForStorage(form);
  assert.equal(sanitized.verification.ssnInput, '6789');
  assert.equal(sanitized.verification.ssnMasked, '***-**-6789');
});

test('validateApplicationForSubmission rejects underage applicant and missing consent', () => {
  const underage = createBaseApplication();
  underage.personal.dateOfBirth = '2014-01-01';
  underage.verification.agreeTerms = false;

  const errors = validateApplicationForSubmission(underage);
  assert.ok(errors.some((e) => e.includes('18 years old')));
  assert.ok(errors.some((e) => e.includes('cardholder terms')));
});

test('evaluateUnderwriting approves qualified applicant and issues virtual card', () => {
  const form = createBaseApplication({ cardId: 'aurelia-reserve' });
  const decision = evaluateUnderwriting('AUR-100001', form);

  assert.equal(decision.status, 'APPROVED');
  assert.ok((decision.approvedLimit ?? 0) >= 10000);
  assert.ok((decision.approvedApr ?? 0) >= 20.99);
  assert.equal(decision.virtualCard?.cardholderName, 'MAYA LIN');
  assert.ok(decision.virtualCard?.maskedNumber.startsWith('•••• •••• •••• '));
});

test('evaluateUnderwriting routes borderline applicant to MANUAL_REVIEW', () => {
  const form = createBaseApplication({ cardId: 'aurelia-reserve' });
  form.financial.creditScoreTier = 'good';
  form.financial.annualIncome = 72000;

  const decision = evaluateUnderwriting('AUR-100002', form);
  assert.equal(decision.status, 'MANUAL_REVIEW');
  assert.ok(decision.reasons.length >= 1);
  assert.equal(decision.recommendedCardId, 'aurelia-rewards');
});

test('evaluateUnderwriting declines high DTI applicant and suggests fallback card when applicable', () => {
  const form = createBaseApplication({ cardId: 'aurelia-reserve' });
  form.financial.annualIncome = 30000;
  form.financial.additionalIncome = 0;
  form.personal.monthlyHousingPayment = 1400;
  form.financial.monthlyDebtPayments = 600;
  form.financial.creditScoreTier = 'fair';

  const decision = evaluateUnderwriting('AUR-100003', form);
  assert.equal(decision.status, 'DECLINED');
  assert.ok(decision.dtiRatio > 0.55);
});

test('evaluatePrequalification ranks card matches accurately without hard pull', () => {
  const result = evaluatePrequalification({
    annualIncome: 95000,
    monthlyHousingPayment: 1800,
    monthlyDebtPayments: 300,
    creditScoreTier: 'good',
  });

  assert.equal(result.matches.length, 3);
  const essential = result.matches.find((m) => m.cardId === 'aurelia-essential');
  const reserve = result.matches.find((m) => m.cardId === 'aurelia-reserve');
  assert.equal(essential?.eligible, true);
  assert.equal(reserve?.eligible, false);
});
