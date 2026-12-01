# Project Overview — Foot & Ankle Clinic

A **100% local-first, zero-backend clinical web application** for Orthopaedic Foot & Ankle Outpatient Examination, Clinical Scoring, and Multilingual Surgical Consent Packets.

---

## 1. Tech Stack & Architecture
- **Framework:** Next.js `16.4.6` (App Router, Turbopack, React `19.3.0`, TypeScript strict mode)
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` in `src/app/globals.css`)
- **State Management:** Zustand `5.1.0` (`src/lib/store.ts`) — single source of truth for `activeCase`, `clinicProfile`, UI navigation, and persisted print/letterhead preferences (`fa_letterhead_settings` in `localStorage`)
- **Local Persistence:** Dexie.js `4.4.7` + `dexie-react-hooks` (`src/lib/db.ts`) — browser IndexedDB (`clinicProfile` & `cases` tables), with JSON import/export backups
- **Document Exports:** `docx` (`.docx` generation), `jspdf` + `html2canvas` (`.pdf`), `jszip` (batch `.zip` & `.csv` export), `file-saver`
- **Signatures:** `react-signature-canvas` (touch/mouse/stylus pads)
- **Icons & Fonts:** `lucide-react` + `next/font/google` (`Inter` + 6 `Noto Sans` Indic scripts: Devanagari, Gujarati, Gurmukhi, Tamil, Malayalam, Kannada)

---

## 2. Core Clinical Capabilities

### A. Structured Foot & Ankle Examination Workbench (`src/components/exam/`)
- **Full-Width 3-Zone Desktop Layout (`xl+`):**
  1. **Left Section Nav (`210px`):** Quick jump-bar + `Mark All Normal` & `Reset Exam` actions.
  2. **Fluid Center Canvas:** 8 structured sections (`Footwear & Gait`, `Standing Inspection`, `Palpation & Pulses`, `Deformity`, `Movements (ROM)`, `Neurology`, `Special Tests`, `Diagnosis & Plan`) with inline detailing (`InlineDetailStrips.tsx` for toe deformities `1–5` and anatomical site zones) and row-level remarks.
  3. **Right Live Clinical Summary Rail (`340px–380px`, collapsible):** Real-time patient snapshot, quick actions, and live provisional diagnosis/notes.
- **Pathology Add-On Modules (`PathologyAddOns.tsx`):**
  - **Diabetic Foot & Ulcer Assessment:** Multi-ulcer logger, Wagner `0–5`, University of Texas `0–3 × A–D`, 10g monofilament, 128 Hz tuning fork / VPT, ABI, toe pressure, capillary refill, Charcot flags.
  - **Trauma / Fracture Assessment:** Mechanism, date/time, Closed Tscherne `0–3` / Open Gustilo `I–IIIC`, wrinkle sign, fracture blisters, tense swelling, compartment screen, pre/post-reduction neurovascular status, immobilization.
  - **Clinical Scores:** Color-graded **VAS Pain (0–10)** and the **Official 17-question IFAS Score** (`/68` raw, `/100` normalized; separate L/R when Bilateral). *(AOFAS is intentionally excluded.)*

### B. Multi-Procedure Surgical Consent Packet (`src/components/consent/`)
- **31 Verbatim Surgical Consent Templates** (`src/data/consents/`): Rendered verbatim with automatic live placeholder interpolation (`interpolateConsentText()` in `src/lib/consentParser.ts`) from `activeCase` and `clinicProfile`.
- **Multi-Procedure Packet:** Tabbed consent bar allowing multiple procedures per patient case, with 3 signature pads per consent (Patient/Guardian, Witness, Operating Surgeon) and 1-click **"Apply These Signatures to All Consents in Packet"**.
- **7-Language Support:** English (`en`) plus Hindi (`hi`), Gujarati (`gu`), Punjabi (`pa`), Tamil (`ta`), Malayalam (`ml`), and Kannada (`kn`). Static translations are stored in `src/data/consents/{lang}/` and registered via `src/data/consents/translatedRegistry.ts` (`hi`, `gu`, `pa`, `ta` populated; `ml`, `kn` fall back to English until generated).
- **Bilingual Print Mode:** Optional toggle to print vernacular consent followed by English.

### C. Print, Pre-Printed Letterhead & Exports (`src/components/print/`, `src/lib/`)
- **Printable Blank Form (`PrintableBlankForm.tsx`):** Pen-and-paper 2-page A4 examination sheet with crisp `slate-800` section boxes, `1px solid #334155` table gridlines, optional Diabetic/VAS/Consent add-ons, and a `12mm` Page 2 running patient strip.
- **Pre-Printed vs. Digital Letterhead Mode (`Letterhead.tsx`):** Configurable in the **Print Blank Form** popover (`35mm`, `45mm` default, `55mm`, or custom `10–90mm` top spacer for hospital stationery, or bordered Digital Header for plain A4), with an option to apply the spacer to filled Exam/Consent prints.
- **Client-Side Exports & Sharing (`ExportShareMenu.tsx`):** Export individual or batch cases as `.docx`, `.pdf`, `.zip`/`.csv`, or share clinical summaries via email/Web Share.

---

## 3. Directory Map
```text
foot-ankle-clinic/
├── memory.md                 # Non-negotiable constraints & technical gotchas
├── handoff.md                # Session handoff & current status
├── projectoverview.md        # High-level project overview (this file)
├── state.md                  # Working state notes
├── scripts/
│   └── translate-consents.mjs
└── src/
    ├── app/                  # Next.js App Router (layout.tsx, page.tsx, globals.css)
    ├── components/
    │   ├── AppShell.tsx      # Top bar, Print Blank Form popover, tab navigation
    │   ├── PatientBanner.tsx # Sticky patient demographics banner
    │   ├── PrintableBlankForm.tsx
    │   ├── ExportShareMenu.tsx
    │   ├── SavedCasesDrawer.tsx
    │   ├── ClinicSetupModal.tsx
    │   ├── exam/             # ExamModule, PathologyAddOns, InlineDetailStrips
    │   ├── consent/          # ConsentModule, SignatureBlock, FormattedConsentText
    │   └── print/            # Letterhead, PrintExam, PrintConsent
    ├── data/
    │   ├── footAnkleExamSchema.ts
    │   ├── consentUiLabels.ts
    │   └── consents/         # 31 English JSONs + {hi,gu,pa,ta}/ + translatedRegistry.ts
    └── lib/
        ├── types.ts
        ├── store.ts
        ├── db.ts
        ├── consentData.ts
        ├── consentParser.ts
        ├── examSummary.ts
        ├── exportDocx.ts
        ├── exportPdf.ts
        ├── batchExport.ts
        └── shareCase.ts
```

---

## 4. Local Development & Verification
```bash
cd "/Volumes/T7 Shield/Foot and ankle consents json/foot-ankle-clinic"
npm run dev     # Start local dev server
npm run build   # Production build + TypeScript typecheck
npm run lint    # ESLint check
```
