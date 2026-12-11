import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { ApplicationFormData, PrequalifyRequest } from '../shared/types.js';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getCardProducts,
  listApplications,
  saveApplicationDecision,
  updateApplicationDraft,
} from './db.js';
import {
  evaluatePrequalification,
  evaluateUnderwriting,
  validateApplicationForSubmission,
} from './underwriting.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/cards', (_req: Request, res: Response) => {
  res.json({ cards: getCardProducts() });
});

app.post('/api/prequalify', (req: Request, res: Response) => {
  const body = req.body as Partial<PrequalifyRequest>;
  const annualIncome = Number(body.annualIncome);
  const monthlyHousingPayment = Number(body.monthlyHousingPayment ?? 0);

  if (!Number.isFinite(annualIncome) || annualIncome <= 0) {
    res.status(400).json({ error: 'Annual income must be a positive number.' });
    return;
  }
  if (!Number.isFinite(monthlyHousingPayment) || monthlyHousingPayment < 0) {
    res.status(400).json({ error: 'Monthly housing payment must be 0 or greater.' });
    return;
  }
  if (!body.creditScoreTier) {
    res.status(400).json({ error: 'Credit score tier is required.' });
    return;
  }

  const cards = getCardProducts();
  const result = evaluatePrequalification(
    {
      annualIncome,
      additionalIncome: Number(body.additionalIncome ?? 0),
      monthlyHousingPayment,
      monthlyDebtPayments: Number(body.monthlyDebtPayments ?? 0),
      creditScoreTier: body.creditScoreTier,
      requestedCardId: body.requestedCardId,
    },
    cards,
  );

  res.json(result);
});

app.get('/api/applications', (_req: Request, res: Response) => {
  const applications = listApplications(25);
  res.json({ applications });
});

app.post('/api/applications', (req: Request, res: Response) => {
  const { formData, currentStep } = req.body as {
    formData?: ApplicationFormData;
    currentStep?: number;
  };

  if (!formData || !formData.cardId) {
    res.status(400).json({ error: 'Invalid application payload: cardId is required.' });
    return;
  }

  const record = createApplication(formData, Number(currentStep) || 1);
  res.status(201).json({ application: record });
});

app.get('/api/applications/:referenceId', (req: Request, res: Response) => {
  const referenceId = String(req.params.referenceId).toUpperCase();
  const record = getApplicationById(referenceId);
  if (!record) {
    res.status(404).json({ error: `Application ${referenceId} not found.` });
    return;
  }
  res.json({ application: record });
});

app.patch('/api/applications/:referenceId', (req: Request, res: Response) => {
  const referenceId = String(req.params.referenceId).toUpperCase();
  const existing = getApplicationById(referenceId);
  if (!existing) {
    res.status(404).json({ error: `Application ${referenceId} not found.` });
    return;
  }

  if (existing.status !== 'DRAFT') {
    res.status(409).json({
      error: 'Submitted applications cannot be modified as drafts.',
      application: existing,
    });
    return;
  }

  const { formData, currentStep } = req.body as {
    formData?: ApplicationFormData;
    currentStep?: number;
  };

  if (!formData) {
    res.status(400).json({ error: 'formData is required.' });
    return;
  }

  const updated = updateApplicationDraft(
    referenceId,
    formData,
    Number(currentStep) || existing.currentStep,
  );

  res.json({ application: updated });
});

app.post('/api/applications/:referenceId/submit', (req: Request, res: Response) => {
  const referenceId = String(req.params.referenceId).toUpperCase();
  const existing = getApplicationById(referenceId);
  if (!existing) {
    res.status(404).json({ error: `Application ${referenceId} not found.` });
    return;
  }

  if (existing.status !== 'DRAFT' && existing.decision) {
    res.json({ application: existing });
    return;
  }

  const payload = (req.body as { formData?: ApplicationFormData })?.formData ?? existing.formData;
  const validationErrors = validateApplicationForSubmission(payload);
  if (validationErrors.length > 0) {
    res.status(400).json({
      error: validationErrors[0],
      errors: validationErrors,
    });
    return;
  }

  const cards = getCardProducts();
  const decision = evaluateUnderwriting(referenceId, payload, cards);
  const updated = saveApplicationDecision(referenceId, payload, decision);

  res.json({ application: updated });
});

app.delete('/api/applications/:referenceId', (req: Request, res: Response) => {
  const referenceId = String(req.params.referenceId).toUpperCase();
  const removed = deleteApplication(referenceId);
  if (!removed) {
    res.status(404).json({ error: `Application ${referenceId} not found.` });
    return;
  }
  res.json({ deleted: true, referenceId });
});

// Serve built Vite frontend if present
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Aurelia Credit Card API listening on http://localhost:${PORT}`);
});
