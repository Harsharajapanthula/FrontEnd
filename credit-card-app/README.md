# Aurelia Financial — Credit Card Application

Full-stack credit card application & onboarding flow built with React, TypeScript, Tailwind CSS, Express, and Node's built-in SQLite (`node:sqlite`).

## Features

- **Card Tier Comparison**: Compare 3 card tiers (`Aurelia Essential`, `Aurelia Rewards+`, `Aurelia Obsidian Reserve`) with APRs, fees, rewards, and live card previews.
- **Soft-Pull Pre-Qualification**: Estimate card eligibility, DTI ratio, credit limit ranges, and APRs without impacting credit score.
- **Multi-Step Application Wizard**:
  1. Card Selection
  2. Personal & Housing Information (with 18+ age validation and live cardholder embossing)
  3. Employment, Income & Credit Standing (with live DTI gauge)
  4. Identity Verification & Schumer Box Disclosures (SSN masked on storage)
  5. Full Review & Edit Jump-Back
  6. Instant Underwriting Decision & Virtual Card Issuance
- **SQLite Persistence**: Drafts auto-save by Reference ID (`AUR-XXXXXX`) and can be resumed or tracked anytime.

## Running Locally

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API (Express): `http://localhost:3001`

## Tests & Build

```bash
npm test
npm run build
```
