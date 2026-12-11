import { useState } from 'react';
import { ArrowLeft, ArrowRight, Wand2 } from 'lucide-react';
import type { HousingStatus, PersonalInfo } from '../../../shared/types.ts';

interface PersonalInfoStepProps {
  data: PersonalInfo;
  onChange: (updated: PersonalInfo) => void;
  onBack: () => void;
  onNext: () => void;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
];

function getAgeFromDob(dob: string): number | null {
  if (!dob) return null;
  const date = new Date(`${dob}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const m = now.getUTCMonth() - date.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < date.getUTCDate())) age -= 1;
  return age;
}

export function PersonalInfoStep({
  data,
  onChange,
  onBack,
  onNext,
}: PersonalInfoStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateField<K extends keyof PersonalInfo>(key: K, value: PersonalInfo[K]) {
    onChange({ ...data, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function fillSample() {
    onChange({
      firstName: 'Jordan',
      lastName: 'Mercer',
      email: 'jordan.mercer@example.com',
      phone: '(415) 555-0148',
      dateOfBirth: '1992-08-19',
      citizenship: 'US Citizen',
      streetAddress: '742 Evergreen Terrace',
      unit: 'Suite 4B',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      housingStatus: 'rent',
      monthlyHousingPayment: 2150,
    });
    setErrors({});
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!data.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!data.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (data.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a 10-digit phone number';
    }
    const age = getAgeFromDob(data.dateOfBirth);
    if (age === null) {
      nextErrors.dateOfBirth = 'Date of birth is required';
    } else if (age < 18) {
      nextErrors.dateOfBirth = 'You must be at least 18 years old to apply';
    }
    if (!data.streetAddress.trim()) nextErrors.streetAddress = 'Street address is required';
    if (!data.city.trim()) nextErrors.city = 'City is required';
    if (!data.state.trim()) nextErrors.state = 'State is required';
    if (!/^\d{5}(-\d{4})?$/.test(data.zipCode.trim())) {
      nextErrors.zipCode = 'Enter a valid 5-digit ZIP code';
    }
    if (data.monthlyHousingPayment === '' || Number(data.monthlyHousingPayment) < 0) {
      nextErrors.monthlyHousingPayment = 'Enter 0 or your monthly housing cost';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onNext();
  }

  return (
    <form onSubmit={handleContinue} className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl text-slate-950 sm:text-3xl">
            Tell us about yourself
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Your legal name appears on your card and must match your government ID.
          </p>
        </div>

        <button
          type="button"
          onClick={fillSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <Wand2 className="h-3.5 w-3.5 text-amber-600" />
          Fill Sample Data
        </button>
      </div>

      {/* Name & Contact */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Contact Information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">First Name *</label>
            <input
              type="text"
              value={data.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              placeholder="Jordan"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-rose-600">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Last Name *</label>
            <input
              type="text"
              value={data.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              placeholder="Mercer"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-rose-600">{errors.lastName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Email Address *</label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="jordan@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Mobile Phone *</label>
            <input
              type="tel"
              value={data.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="(415) 555-0148"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Date of Birth *</label>
            <input
              type="date"
              value={data.dateOfBirth}
              onChange={(e) => updateField('dateOfBirth', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-xs text-rose-600">{errors.dateOfBirth}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Residency Status</label>
            <select
              value={data.citizenship}
              onChange={(e) => updateField('citizenship', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="US Citizen">US Citizen</option>
              <option value="Permanent Resident">Permanent Resident (Green Card)</option>
              <option value="Resident Visa">US Resident Visa Holder</option>
            </select>
          </div>
        </div>
      </div>

      {/* Residential Address & Housing */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Residential Address &amp; Housing
        </h3>

        <div className="grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700">Street Address *</label>
            <input
              type="text"
              value={data.streetAddress}
              onChange={(e) => updateField('streetAddress', e.target.value)}
              placeholder="742 Evergreen Terrace"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.streetAddress && (
              <p className="mt-1 text-xs text-rose-600">{errors.streetAddress}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Apt / Suite</label>
            <input
              type="text"
              value={data.unit}
              onChange={(e) => updateField('unit', e.target.value)}
              placeholder="Apt 4B"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">City *</label>
            <input
              type="text"
              value={data.city}
              onChange={(e) => updateField('city', e.target.value)}
              placeholder="San Francisco"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">State *</label>
            <select
              value={data.state}
              onChange={(e) => updateField('state', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="">Select</option>
              {US_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && <p className="mt-1 text-xs text-rose-600">{errors.state}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">ZIP Code *</label>
            <input
              type="text"
              value={data.zipCode}
              onChange={(e) => updateField('zipCode', e.target.value)}
              placeholder="94107"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.zipCode && (
              <p className="mt-1 text-xs text-rose-600">{errors.zipCode}</p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700">Housing Status</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['own', 'rent', 'other'] as HousingStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => updateField('housingStatus', status)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                    data.housingStatus === status
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700">
              Monthly Rent / Mortgage Payment ($) *
            </label>
            <input
              type="number"
              min={0}
              step={50}
              value={data.monthlyHousingPayment}
              onChange={(e) =>
                updateField(
                  'monthlyHousingPayment',
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="2150"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.monthlyHousingPayment && (
              <p className="mt-1 text-xs text-rose-600">{errors.monthlyHousingPayment}</p>
            )}
          </div>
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
          Continue to Income
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
