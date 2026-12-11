import { Check } from 'lucide-react';

export interface StepDefinition {
  id: number;
  label: string;
  shortLabel: string;
}

export const APPLICATION_STEPS: StepDefinition[] = [
  { id: 1, label: 'Select Card', shortLabel: 'Card' },
  { id: 2, label: 'Personal Info', shortLabel: 'Personal' },
  { id: 3, label: 'Income & Credit', shortLabel: 'Financial' },
  { id: 4, label: 'Identity & Terms', shortLabel: 'Verify' },
  { id: 5, label: 'Review & Submit', shortLabel: 'Review' },
  { id: 6, label: 'Decision', shortLabel: 'Decision' },
];

interface StepIndicatorProps {
  currentStep: number;
  maxVisitedStep: number;
  isLocked: boolean;
  onSelectStep: (step: number) => void;
}

export function StepIndicator({
  currentStep,
  maxVisitedStep,
  isLocked,
  onSelectStep,
}: StepIndicatorProps) {
  return (
    <nav aria-label="Application progress" className="w-full">
      <ol className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {APPLICATION_STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const canJump = !isLocked && step.id <= maxVisitedStep && step.id < 6;

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onSelectStep(step.id)}
                className={`group flex w-full flex-col items-start rounded-xl border p-2 text-left transition-all sm:p-2.5 ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : isCompleted
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 hover:border-emerald-300'
                      : 'border-slate-200 bg-white text-slate-400'
                } ${canJump ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : step.id}
                  </span>
                  <span className="hidden text-[10px] font-medium uppercase tracking-wider opacity-60 lg:inline">
                    Step {step.id}
                  </span>
                </div>
                <span className="mt-1.5 hidden truncate text-xs font-medium sm:block w-full">
                  {step.label}
                </span>
                <span className="mt-1 truncate text-[11px] font-medium sm:hidden w-full">
                  {step.shortLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
