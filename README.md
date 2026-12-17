# CertBuilder: ISO & VCA document kit for construction companies

CertBuilder is a browser app that generates the complete management-system documentation a
construction company needs for certification against:

| Standard | Edition targeted |
| --- | --- |
| **ISO 9001** – Quality | ISO 9001:2026 |
| **ISO 14001** – Environment | ISO 14001:2026 |
| **ISO 45001** – Occupational health & safety | ISO 45001:2018 + Amd 1:2024 |
| **VCA / SCC** – SHE Checklist Contractors | VCA 2026/6.1 (VCA\*, VCA\*\*, VCA Petrochemie) |

Answer a short questionnaire about your company: country, activities, high-risk work, role titles,
use of subcontractors and temporary workers, and which certificates you want. CertBuilder then
writes about 70 tailored documents:

- **Manual & policies**: the management system manual, QHSE policy, alcohol & drugs policy, golden rules & stop-work authority
- **Procedures** (31): context, risks & opportunities, legal register, objectives, roles, management of change,
  competence & VCA training, communication & toolbox meetings, document control, equipment & calibration, PPE,
  tendering, project execution, design, purchasing & subcontractors, inspection & release, nonconforming work,
  permits to work, risk assessment (RI&E/TRA/LMRA), inspections, incidents, emergencies, occupational health,
  hazardous substances, environmental aspects, waste, KPIs, internal audit, management review, corrective action,
  and customer satisfaction
- **Plans**: a safety culture & leadership programme, plus project SHE plan and project quality plan templates
- **Forms & registers** (34): RI&E, TRA, LMRA card, training matrix, toolbox records, inspection checklists,
  incident reports, LTI statistics, equipment register, subcontractor evaluation, ITP, NCR, audit, management review and more

The content adapts to the profile. It covers only the hazards you selected, uses local legislation and terms
(NL: Arbobesluit, RI&E, V&G-plan, BHV, KLIC/CROW 500; BE: Codex welzijn op het werk; UK: CDM 2015, COSHH, RIDDOR; DE: ArbSchG, BaustellV),
includes subcontractor controls only if you use subcontractors, and so on.

## Features

- **Onboarding wizard**, plus an example company so you can explore the app first
- **Document library** with status workflow (Draft → In review → Approved → Implemented), revision and approval data
- **In-place editing** of any section, in simple markdown. Your edits survive later profile changes, and you can restore the generated text at any time
- **Highlighted fill-in fields** for information only you can supply
- **Compliance matrix**: every clause / VCA chapter → covering documents → evidence the auditor will ask for, with a CSV export for Excel
- **Readiness dashboard** per standard, with your biggest gaps
- **Roadmap to certification**: 7 phases and about 45 concrete steps, from appointing a coordinator to the Stage 2 / VCA audit and surveillance
- **Export**: Word (.docx) per document, one combined Word file, a ZIP of the full kit in folders, print/PDF, Markdown, and JSON backup/restore
- Everything runs **locally in the browser** (localStorage). No server, no upload.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ – host anywhere
```

## Project structure

```
src/
  types.ts                 Profile, document/block model, app state
  data/standards.ts        Requirement catalogue per standard (paraphrased) + editions
  data/roadmap.ts          Certification roadmap phases & tasks
  data/options.ts          Activities, hazards, countries, client types
  content/helpers.ts       Block builders, profile helpers, local terminology, legislation lists
  content/docs/*.ts        The document templates (one function per document)
  content/registry.ts      Document catalogue and applicability rules
  lib/                     Store, markdown ↔ blocks, readiness scoring, DOCX/ZIP export, router
  views/, components/      React UI
```

To add a document, add a `DocTemplate` to one of the `content/docs/*.ts` files. Give it an id, a title, the
requirement ids it covers (`refs`) and a `build(profile)` function that returns sections. It then appears
automatically in the library, the compliance matrix, the readiness scores and the exports.

## Important

The generated documents are a strong, standards-aligned starting point. They are not a certificate.
Certification bodies check that you really work the way your documents say, usually with at least
three months of records, an internal audit and a management review. Requirement texts in this tool are
paraphrased. Check clause numbers against your purchased copies of the ISO standards, and check VCA question
numbers and must-questions against the official SSVV VCA 2026/6.1 checklist.

## Branding

The app uses the BizzMine colour scheme: navy-indigo `#262563` / `#1a1947`, sky blue `#1bc3ff` / `#009bd6` and orange `#ff8f2d` / `#cd7324`, with Nunito for headings and Inter for body text.
All app colours are theme variables at the top of `src/index.css`. The colour of the generated documents is set per company in the profile (Branding & dates).
