import { useEffect, useState } from 'react';
import { Clock, Search, Trash2, X } from 'lucide-react';
import type { ApplicationRecord, CardProduct } from '../../shared/types.ts';
import {
  deleteApplicationRecord,
  fetchApplication,
  fetchRecentApplications,
} from '../api.ts';

interface SavedApplicationsModalProps {
  isOpen: boolean;
  cards: CardProduct[];
  onClose: () => void;
  onLoadApplication: (record: ApplicationRecord) => void;
}

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  MANUAL_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  DECLINED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function SavedApplicationsModal({
  isOpen,
  cards,
  onClose,
  onLoadApplication,
}: SavedApplicationsModalProps) {
  const [referenceInput, setReferenceInput] = useState('');
  const [recent, setRecent] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setLoading(true);
    fetchRecentApplications()
      .then(setRecent)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load applications'))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const ref = referenceInput.trim().toUpperCase();
    if (!ref) return;
    setError(null);
    setLoading(true);
    try {
      const record = await fetchApplication(ref);
      onLoadApplication(record);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application not found.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(ref: string) {
    try {
      await deleteApplicationRecord(ref);
      setRecent((prev) => prev.filter((item) => item.referenceId !== ref));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete record.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Resume or Track Application
            </h2>
            <p className="text-xs text-slate-500">
              Enter your reference ID (e.g. AUR-123456) or select a saved record
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <form onSubmit={handleLookup} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Reference ID (e.g., AUR-482910)"
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 font-mono-code text-sm uppercase focus:border-slate-900 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !referenceInput.trim()}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Look Up
            </button>
          </form>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              <span>Recent Applications in Local Database</span>
            </div>

            {loading && recent.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">Loading...</p>
            ) : recent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No saved applications yet. Start applying to create a tracked draft.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recent.map((item) => {
                  const card = cards.find((c) => c.id === item.formData.cardId);
                  const applicantName =
                    `${item.formData.personal.firstName} ${item.formData.personal.lastName}`.trim() ||
                    'Unnamed Applicant';
                  return (
                    <div
                      key={item.referenceId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-slate-300 hover:bg-slate-50/60"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code text-xs font-semibold text-slate-900">
                            {item.referenceId}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              STATUS_BADGE[item.status] ?? STATUS_BADGE.DRAFT
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-slate-800">
                          {applicantName} · {card?.name ?? item.formData.cardId}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Updated {new Date(item.updatedAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadApplication(item);
                            onClose();
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
                        >
                          {item.status === 'DRAFT' ? 'Resume' : 'View'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.referenceId)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete record"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
