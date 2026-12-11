import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  ApplicationFormData,
  ApplicationRecord,
  ApplicationStatus,
  CardProduct,
  UnderwritingDecision,
} from '../shared/types.js';
import { CARD_PRODUCTS } from './cardsData.js';
import { sanitizeFormDataForStorage } from './underwriting.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'credit-card-app.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS card_products (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS applications (
    reference_id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    current_step INTEGER NOT NULL DEFAULT 1,
    form_data TEXT NOT NULL,
    decision TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function seedCardProducts(): void {
  const upsert = db.prepare(`
    INSERT INTO card_products (id, payload, sort_order)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, sort_order = excluded.sort_order
  `);

  CARD_PRODUCTS.forEach((card, index) => {
    upsert.run(card.id, JSON.stringify(card), index);
  });
}

seedCardProducts();

export function getCardProducts(): CardProduct[] {
  const rows = db
    .prepare('SELECT payload FROM card_products ORDER BY sort_order ASC')
    .all() as Array<{ payload: string }>;
  return rows.map((row) => JSON.parse(row.payload) as CardProduct);
}

interface ApplicationRow {
  reference_id: string;
  status: ApplicationStatus;
  current_step: number;
  form_data: string;
  decision: string | null;
  created_at: string;
  updated_at: string;
}

function rowToRecord(row: ApplicationRow): ApplicationRecord {
  return {
    referenceId: row.reference_id,
    status: row.status,
    currentStep: row.current_step,
    formData: JSON.parse(row.form_data) as ApplicationFormData,
    decision: row.decision ? (JSON.parse(row.decision) as UnderwritingDecision) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function generateReferenceId(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `AUR-${randomDigits}`;
}

export function createApplication(
  formData: ApplicationFormData,
  currentStep = 1,
): ApplicationRecord {
  let referenceId = generateReferenceId();
  while (getApplicationById(referenceId)) {
    referenceId = generateReferenceId();
  }

  const now = new Date().toISOString();
  const sanitized = sanitizeFormDataForStorage(formData);

  db.prepare(`
    INSERT INTO applications (reference_id, status, current_step, form_data, decision, created_at, updated_at)
    VALUES (?, 'DRAFT', ?, ?, NULL, ?, ?)
  `).run(referenceId, currentStep, JSON.stringify(sanitized), now, now);

  return getApplicationById(referenceId)!;
}

export function getApplicationById(referenceId: string): ApplicationRecord | null {
  const row = db
    .prepare('SELECT * FROM applications WHERE reference_id = ?')
    .get(referenceId) as ApplicationRow | undefined;
  return row ? rowToRecord(row) : null;
}

export function listApplications(limit = 20): ApplicationRecord[] {
  const rows = db
    .prepare('SELECT * FROM applications ORDER BY updated_at DESC LIMIT ?')
    .all(limit) as unknown as ApplicationRow[];
  return rows.map(rowToRecord);
}

export function updateApplicationDraft(
  referenceId: string,
  formData: ApplicationFormData,
  currentStep: number,
): ApplicationRecord | null {
  const existing = getApplicationById(referenceId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const sanitized = sanitizeFormDataForStorage(formData);

  db.prepare(`
    UPDATE applications
    SET form_data = ?, current_step = ?, updated_at = ?
    WHERE reference_id = ?
  `).run(JSON.stringify(sanitized), currentStep, now, referenceId);

  return getApplicationById(referenceId);
}

export function saveApplicationDecision(
  referenceId: string,
  formData: ApplicationFormData,
  decision: UnderwritingDecision,
): ApplicationRecord | null {
  const existing = getApplicationById(referenceId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const sanitized = sanitizeFormDataForStorage(formData);

  db.prepare(`
    UPDATE applications
    SET status = ?, current_step = 6, form_data = ?, decision = ?, updated_at = ?
    WHERE reference_id = ?
  `).run(
    decision.status,
    JSON.stringify(sanitized),
    JSON.stringify(decision),
    now,
    referenceId,
  );

  return getApplicationById(referenceId);
}

export function deleteApplication(referenceId: string): boolean {
  const result = db
    .prepare('DELETE FROM applications WHERE reference_id = ?')
    .run(referenceId);
  return result.changes > 0;
}
