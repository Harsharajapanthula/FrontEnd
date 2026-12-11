import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FolderSearch,
  Loader2,
  Shield,
  Sparkles,
} from 'lucide-react';
import type {
  ApplicationFormData,
  ApplicationRecord,
  CardProduct,
  PrequalifyRequest,
} from '../shared/types.ts';
import {
  createApplicationDraft,
  fetchCards,
  submitApplication,
  updateApplicationDraft,
} from './api.ts';
import { CardVisual } from './components/CardVisual.tsx';
import { PrequalifyModal } from './components/PrequalifyModal.tsx';
import { SavedApplicationsModal } from './components/SavedApplicationsModal.tsx';
import { StepIndicator } from './components/StepIndicator.tsx';
import { CardSelectionStep } from './components/steps/CardSelectionStep.tsx';
import { DecisionStep } from './components/steps/DecisionStep.tsx';
import { FinancialInfoStep } from './components/steps/FinancialInfoStep.tsx';
import { PersonalInfoStep } from './components/steps/PersonalInfoStep.tsx';
import { ReviewStep } from './components/steps/ReviewStep.tsx';
import { VerificationStep } from './components/steps/VerificationStep.tsx';

function createEmptyFormData(cardId = 'aurelia-rewards'): ApplicationFormData {
  return {
    cardId,
    personal: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      citizenship: 'US Citizen',
      streetAddress: '',
      unit: '',
      city: '',
      state: '',
      zipCode: '',
      housingStatus: 'rent',
      monthlyHousingPayment: '',
    },
    financial: {
      employmentStatus: 'full_time',
      employerName: '',
      jobTitle: '',
      yearsEmployed: '',
      annualIncome: '',
      additionalIncome: '',
      monthlyDebtPayments: '',
      creditScoreTier: 'good',
    },
    verification: {
      ssnInput: '',
      idType: 'drivers_license',
      idNumber: '',
      paperlessStatements: true,
      consentElectronic: false,
      agreeTerms: false,
      certifyAccuracy: false,
    },
  };
}

export function App() {
  const [cards, setCards] = useState<CardProduct[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);
  const [formData, setFormData] = useState<ApplicationFormData>(() =>
    createEmptyFormData('aurelia-rewards'),
  );

  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<ApplicationRecord | null>(null);
  const [syncingDraft, setSyncingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [prequalifyOpen, setPrequalifyOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);

  useEffect(() => {
    fetchCards()
      .then((loaded) => {
        setCards(loaded);
        if (loaded.length > 0) {
          setFormData((prev) =>
            loaded.some((c) => c.id === prev.cardId)
              ? prev
              : { ...prev, cardId: loaded[0].id },
          );
        }
      })
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : 'Unable to reach API server.'),
      )
      .finally(() => setLoadingCards(false));
  }, []);

  const selectedCard = useMemo(
    () => cards.find((c) => c.id === formData.cardId) ?? cards[0],
    [cards, formData.cardId],
  );

  async function persistProgress(nextStep: number, dataToSave: ApplicationFormData) {
    setSyncingDraft(true);
    try {
      if (!referenceId) {
        const created = await createApplicationDraft(dataToSave, nextStep);
        setReferenceId(created.referenceId);
        setSavedRecord(created);
      } else if (savedRecord?.status === 'DRAFT' || !savedRecord) {
        const updated = await updateApplicationDraft(
          referenceId,
          dataToSave,
          nextStep,
        );
        setSavedRecord(updated);
      }
    } catch {
      // Keep UI responsive even if background draft sync fails transiently
    } finally {
      setSyncingDraft(false);
    }
  }

  function goToStep(step: number) {
    setCurrentStep(step);
    setMaxVisitedStep((prev) => Math.max(prev, step));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleAdvance(nextStep: number) {
    await persistProgress(nextStep, formData);
    goToStep(nextStep);
  }

  async function handleSubmitApplication() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      let activeRef = referenceId;
      if (!activeRef) {
        const created = await createApplicationDraft(formData, 5);
        activeRef = created.referenceId;
        setReferenceId(activeRef);
      }
      const decided = await submitApplication(activeRef, formData);
      setSavedRecord(decided);
      setCurrentStep(6);
      setMaxVisitedStep(6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleStartNew(cardId = 'aurelia-rewards') {
    setReferenceId(null);
    setSavedRecord(null);
    setSubmitError(null);
    setFormData(createEmptyFormData(cardId));
    setCurrentStep(1);
    setMaxVisitedStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleApplyFromPrequalify(cardId: string, prefill: PrequalifyRequest) {
    const updated: ApplicationFormData = {
      ...createEmptyFormData(cardId),
      personal: {
        ...createEmptyFormData(cardId).personal,
        monthlyHousingPayment: prefill.monthlyHousingPayment,
      },
      financial: {
        ...createEmptyFormData(cardId).financial,
        annualIncome: prefill.annualIncome,
        monthlyDebtPayments: prefill.monthlyDebtPayments ?? 0,
        creditScoreTier: prefill.creditScoreTier,
      },
    };
    setReferenceId(null);
    setSavedRecord(null);
    setFormData(updated);
    setPrequalifyOpen(false);
    goToStep(2);
    void persistProgress(2, updated);
  }

  function handleLoadSaved(record: ApplicationRecord) {
    setReferenceId(record.referenceId);
    setSavedRecord(record);
    setFormData(record.formData);
    setSubmitError(null);

    if (record.status !== 'DRAFT' && record.decision) {
      setCurrentStep(6);
      setMaxVisitedStep(6);
    } else {
      const targetStep = Math.min(5, Math.max(1, record.currentStep || 2));
      setCurrentStep(targetStep);
      setMaxVisitedStep(targetStep);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const isLocked = Boolean(savedRecord && savedRecord.status !== 'DRAFT');
  const cardholderPreviewName = `${formData.personal.firstName} ${formData.personal.lastName}`.trim();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-300 shadow-xs">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-slate-950">
                  Aurelia Financial
                </span>
                {referenceId && (
                  <span className="hidden rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-slate-700 sm:inline-block">
                    {referenceId}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Credit Card Application &amp; Instant Underwriting
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {syncingDraft && (
              <span className="hidden items-center gap-1 text-xs text-slate-500 md:inline-flex">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving draft...
              </span>
            )}
            {!syncingDraft && referenceId && currentStep < 6 && (
              <span className="hidden items-center gap-1 text-xs text-emerald-700 md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Draft saved
              </span>
            )}

            <button
              type="button"
              onClick={() => setPrequalifyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden sm:inline">Pre-Qualify</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FolderSearch className="h-3.5 w-3.5 text-slate-600" />
              <span>Track / Resume</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {loadingCards ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-slate-700" />
            <p className="mt-3 text-sm">Loading credit card products...</p>
          </div>
        ) : loadError ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm font-semibold text-rose-700">
              Unable to connect to the backend API
            </p>
            <p className="mt-1 text-xs text-slate-600">{loadError}</p>
          </div>
        ) : (
          <div className="space-y-8">
            <StepIndicator
              currentStep={currentStep}
              maxVisitedStep={maxVisitedStep}
              isLocked={isLocked}
              onSelectStep={goToStep}
            />

            {currentStep === 1 && (
              <CardSelectionStep
                cards={cards}
                selectedCardId={formData.cardId}
                onSelectCard={(id) => setFormData((prev) => ({ ...prev, cardId: id }))}
                onContinue={() => handleAdvance(2)}
                onOpenPrequalify={() => setPrequalifyOpen(true)}
              />
            )}

            {currentStep >= 2 && currentStep <= 5 && selectedCard && (
              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-8">
                  {currentStep === 2 && (
                    <PersonalInfoStep
                      data={formData.personal}
                      onChange={(personal) =>
                        setFormData((prev) => ({ ...prev, personal }))
                      }
                      onBack={() => goToStep(1)}
                      onNext={() => handleAdvance(3)}
                    />
                  )}

                  {currentStep === 3 && (
                    <FinancialInfoStep
                      data={formData.financial}
                      monthlyHousingPayment={
                        Number(formData.personal.monthlyHousingPayment) || 0
                      }
                      onChange={(financial) =>
                        setFormData((prev) => ({ ...prev, financial }))
                      }
                      onBack={() => goToStep(2)}
                      onNext={() => handleAdvance(4)}
                    />
                  )}

                  {currentStep === 4 && (
                    <VerificationStep
                      data={formData.verification}
                      selectedCard={selectedCard}
                      onChange={(verification) =>
                        setFormData((prev) => ({ ...prev, verification }))
                      }
                      onBack={() => goToStep(3)}
                      onNext={() => handleAdvance(5)}
                    />
                  )}

                  {currentStep === 5 && (
                    <ReviewStep
                      formData={formData}
                      selectedCard={selectedCard}
                      submitting={submitting}
                      submitError={submitError}
                      onEditStep={goToStep}
                      onBack={() => goToStep(4)}
                      onSubmit={handleSubmitApplication}
                    />
                  )}
                </div>

                {/* Sticky Live Card Sidebar */}
                <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Live Card Preview
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {selectedCard.tierLabel}
                      </span>
                    </div>

                    <CardVisual
                      card={selectedCard}
                      cardholderName={cardholderPreviewName}
                      compact
                    />

                    <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Annual Fee</span>
                        <span className="font-semibold text-slate-900">
                          ${selectedCard.annualFee}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">APR Range</span>
                        <span className="font-mono-code font-medium text-slate-900">
                          {selectedCard.aprMin}%–{selectedCard.aprMax}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Welcome Bonus</span>
                        <span className="font-semibold text-emerald-700">
                          {selectedCard.welcomeBonusTitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
                      <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        Your progress is persisted locally in SQLite. You can pause and
                        resume anytime using your Reference ID.
                      </span>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {currentStep === 6 && savedRecord && (
              <DecisionStep
                record={savedRecord}
                cards={cards}
                onStartNew={() => handleStartNew()}
                onApplyRecommended={(cardId) => handleStartNew(cardId)}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        Aurelia Financial Demo Application · Simulated underwriting &amp; virtual card
        issuance backed by Express + SQLite.
      </footer>

      <PrequalifyModal
        isOpen={prequalifyOpen}
        onClose={() => setPrequalifyOpen(false)}
        onApplyWithCard={handleApplyFromPrequalify}
      />

      <SavedApplicationsModal
        isOpen={savedModalOpen}
        cards={cards}
        onClose={() => setSavedModalOpen(false)}
        onLoadApplication={handleLoadSaved}
      />
    </div>
  );
}

export default App;
