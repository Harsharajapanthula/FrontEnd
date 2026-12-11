import type {
  ApplicationFormData,
  ApplicationRecord,
  CardProduct,
  PrequalifyRequest,
  PrequalifyResult,
} from '../shared/types.ts';

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { error?: string; errors?: string[] };
  if (!response.ok) {
    const message =
      data.errors && data.errors.length > 0
        ? data.errors.join(' ')
        : data.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export async function fetchCards(): Promise<CardProduct[]> {
  const res = await fetch('/api/cards');
  const data = await parseJson<{ cards: CardProduct[] }>(res);
  return data.cards;
}

export async function runPrequalification(
  payload: PrequalifyRequest,
): Promise<PrequalifyResult> {
  const res = await fetch('/api/prequalify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<PrequalifyResult>(res);
}

export async function createApplicationDraft(
  formData: ApplicationFormData,
  currentStep: number,
): Promise<ApplicationRecord> {
  const res = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ formData, currentStep }),
  });
  const data = await parseJson<{ application: ApplicationRecord }>(res);
  return data.application;
}

export async function updateApplicationDraft(
  referenceId: string,
  formData: ApplicationFormData,
  currentStep: number,
): Promise<ApplicationRecord> {
  const res = await fetch(`/api/applications/${encodeURIComponent(referenceId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ formData, currentStep }),
  });
  const data = await parseJson<{ application: ApplicationRecord }>(res);
  return data.application;
}

export async function submitApplication(
  referenceId: string,
  formData: ApplicationFormData,
): Promise<ApplicationRecord> {
  const res = await fetch(`/api/applications/${encodeURIComponent(referenceId)}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ formData }),
  });
  const data = await parseJson<{ application: ApplicationRecord }>(res);
  return data.application;
}

export async function fetchApplication(referenceId: string): Promise<ApplicationRecord> {
  const res = await fetch(`/api/applications/${encodeURIComponent(referenceId)}`);
  const data = await parseJson<{ application: ApplicationRecord }>(res);
  return data.application;
}

export async function fetchRecentApplications(): Promise<ApplicationRecord[]> {
  const res = await fetch('/api/applications');
  const data = await parseJson<{ applications: ApplicationRecord[] }>(res);
  return data.applications;
}

export async function deleteApplicationRecord(referenceId: string): Promise<void> {
  const res = await fetch(`/api/applications/${encodeURIComponent(referenceId)}`, {
    method: 'DELETE',
  });
  await parseJson<{ deleted: boolean }>(res);
}
