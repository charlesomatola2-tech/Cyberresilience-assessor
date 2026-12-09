# CyberResilience Assessor

**A NIST CSF 2.0 cybersecurity maturity assessment and decision-support tool**

MSc Management of Business Information Technology, University of Greenwich, 2025/26
Student: Charles Omatola (001509402). Supervisor: Imran Latif

---

## What the tool does

Organisations answer 24 questions across the six NIST Cybersecurity Framework 2.0 functions (Govern, Identify, Protect, Detect, Respond, Recover). The tool scores maturity on Tiers 1 to 4 and then supports decisions with four features:

| Feature | What it gives | How it works |
|---|---|---|
| Industry-aware risk prioritisation | A ranked list of the 24 practices, High / Medium / Low | Gap severity (4 minus tier) x sector weight (1 to 3, from cited sector evidence) x asset criticality (1 to 3). Deterministic. |
| Breach cost simulator | Indicative cost of a ransomware attack or data breach, now and after chosen improvements, with a low to high range | Expected annual loss = annual likelihood x cost of one incident. Defaults from Sophos (2024), IBM (2024) and DSIT (2025); every assumption can be changed in the app. Estimates, not predictions. |
| Regulatory readiness | Indicative readiness % per regulation (UK GDPR, NIS2, PCI DSS, HIPAA, DORA, GLBA, SOX, Telecoms Security Act), top gaps, evidence list and next steps | Evidence-weighted mapping of answers to clauses, capped at 90%. Never shows "compliant". |
| Executive briefing | Top three decisions, business impact and what to do first, in plain English | A Netlify Function sends only validated, structured results (no organisation name or account data) to the Claude API. Falls back to a template if the API is unavailable. All scores stay deterministic. |

Results can be saved to Supabase (owner-only row-level security) and downloaded as a PDF report.

---

## Tech stack

| Technology | Purpose |
|---|---|
| React 18 + Vite 5 | Front end |
| Recharts | Charts |
| jsPDF + jspdf-autotable | PDF report |
| Supabase (Auth + Postgres + RLS) | Accounts and saved assessments |
| Netlify (static site + Functions) | Hosting and the `/api/briefing` function |
| Claude API | Executive briefing text only |
| Vitest + PGlite | Unit, feature and database tests |

---

## Setup

Requires Node.js 18 or later.

```bash
npm install
cp .env.example .env      # then fill in your Supabase URL and anon key
npm run dev               # http://localhost:5173
```

The briefing function only runs on Netlify (or with `netlify dev`). Without it, the app uses the template briefing.

### Database

In the Supabase SQL editor, run in this order:

1. `supabase/migrations/20261208120000_decision_support.sql` (safe to run more than once)
2. `supabase/seed.sql` (sectors and the five case studies)

`npm run seed:generate` rebuilds `seed.sql` from the app's own data. The entity relationship diagram is in `supabase/erd.png`.

---

## Tests

```bash
npm test
```

115 automated tests: scoring and UI (U1 to U17), prioritisation (P1 to P19), readiness (R1 to R18), features and database (T17 to T41), briefing (T45 to T56), simulator (T58 to T75) and password reset (T76 to T77). Database tests run against PGlite (Postgres in WebAssembly), so no live database is needed. T42 to T44 and T57 are manual checks against the live deployment.

---

## Deploy (Netlify CLI)

Drag-and-drop deployment does not include Netlify Functions, so use the CLI:

```bash
npm install -g netlify-cli
netlify login
netlify link              # or: netlify init, for a new site
netlify env:set ANTHROPIC_API_KEY "..."
netlify env:set SUPABASE_URL "..."
netlify env:set SUPABASE_ANON_KEY "..."
netlify env:set VITE_SUPABASE_URL "..."
netlify env:set VITE_SUPABASE_ANON_KEY "..."
npm run deploy            # netlify deploy --prod (builds first)
```

---

## Project structure

```
netlify/functions/briefing.mjs   Netlify Function for /api/briefing
scripts/generateSeed.js          Builds supabase/seed.sql
supabase/                        Migration, seed, schema tests, ERD
src/
  components/                    Screens and dashboard panels
    Results.jsx                  Results dashboard
    RiskPriorities.jsx           Prioritised risks panel
    CostSimulator.jsx            Breach cost simulator panel
    RegulatoryReadiness.jsx      Readiness panel
    ExecutiveBriefing.jsx        Briefing panel
  data/
    questions.js                 24 NIST CSF 2.0 questions
    sectorRiskProfiles.js        Sector weights, assets and sources
    simulatorAssumptions.js      Simulator defaults and sources
    regulatoryMappings.js        Question-to-clause mappings
    financial.js                 Sector financial data and case studies
  utils/                         Scoring, prioritisation, simulator, readiness, briefing, PDF
  server/briefingHandler.js      Briefing validation, Claude call and fallback
  lib/                           Supabase client and saving
  tests/                         Feature tests
```

---

## Limitations

- Scores come from self-assessment and are not verified.
- Simulator figures are indicative estimates from published averages, not predictions. They do not capture very large incidents: all five case-study breaches cost far more than the estimates.
- Readiness is indicative only. Formal compliance needs assessment by a qualified professional.
- The AI briefing can contain mistakes; the deterministic results on the dashboard are the reference.

---

## Academic context

Methodology: Design Science Research (Peffers et al., 2007). Framework: NIST CSF 2.0 (NIST, 2024). Theory: Resource-Based View (Barney, 1991) and dynamic capabilities (Teece, Pisano and Shuen, 1997).
