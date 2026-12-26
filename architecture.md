# Architecture & Design — Buildwell Field Desk

## Product and stack
Construction operations software for tracking projects, material deliveries, clients, teams and financial transactions in one browser workspace. Next.js App Router, JavaScript, Tailwind CSS v4, with localStorage persistence and no backend/database. The dashboard and app modules live at `/` and are navigated in-app.

## Product modules
Dashboard, Projects, Materials, Clients, Team & vendors, Transactions, Reports, and Settings. Each project opens a tabbed workspace for overview, material entries, worker assignments and workdays, vehicles, and expenses. The material register totals quantities from saved material receipt entries; it does not maintain opening stock, on-hand stock, minimums, or closing balances. Site material-use entries remain separate project records and do not reduce receipt totals. Project ledgers and combined workspace ledgers download as DOCX or PDF, generated entirely in the browser; JSON backup/restore and CSV exports remain local-only.

## Design direction

### Design movement
A purpose-built field-office command center: precise and utilitarian like a site logbook, with a crisp digital workspace hierarchy and reassuring human-scale details. Do not copy the reference video's interface.

### Core principles
- Put the next practical job action within easy reach.
- Make project status, delivered quantities, and money readable at a glance.
- Let related projects, materials, and transactions connect through visible controls.
- Keep the phone interface task-oriented and touch friendly.

### Color philosophy
Ink navy anchors the workspace, cool mist surfaces reduce visual weight, and a warm safety-orange highlight marks primary actions and active state. Green and amber status chips distinguish progress/attention without relying on color alone.

### Layout paradigm
A compact app shell with a collapsible left rail, persistent top command bar, overview dashboard, and dense-but-readable records tables that transform into stacked cards on phones. Quick actions open focused sheets/modals.

### Signature elements
- Short monospaced project and transaction identifiers.
- Thin work-order style rules and status strips.
- Delivery totals tied to receipt records and their projects.

### Interaction philosophy
Mutations are direct and reversible until refresh; create forms include only workflow-relevant fields. Receipt totals sum incoming material entries only; project material-use records never subtract from them. Worker assignments can be created before attendance entries; working days and daily rates are logged separately. Client running bills cannot exceed the contract balance. All changes are stored locally and can be exported as JSON; generated ledgers are supporting records, not certified tax documents.

### Animation
Use restrained state transitions for sidebar and dialogs only. Respect reduced-motion preference and keep all data changes immediate and visible.

### Typography system
Use a readable UI sans-serif for navigation/body and tabular numerals for IDs, dates, quantities and money. Hierarchy favors short module titles, compact labels, and high legibility over editorial display typography.

### Brand essence
A practical site-office companion for small construction teams. Personality: clear, capable, steady.

### Brand voice
Direct and action oriented: “Record a material delivery” and “Log a site expense.” Avoid sales copy or unsupported claims.

### Wordmark & logo
A compact geometric beam/structure mark with the BUILDWELL FIELD DESK wordmark.

### Signature brand color
Safety orange `#ed7845`, anchored by ink navy `#17232f` and cool mist `#f2f5f7`.

## Project structure
- `app/layout.js`: metadata and document shell.
- `app/page.js`: app navigation, dashboard, registers, transaction workflows, local persistence and backup/export controls.
- `app/ProjectWorkspace.js`: project-specific materials, labor, vehicle and expense interface.
- `app/material-receipts.mjs`: pure calculation for received quantities.
- `app/project-ledger.mjs`: project ledger aggregation for previews, tests and report exports.
- `app/ledger-exports.mjs`: browser-generated DOCX and PDF ledger files.
- `app/globals.css`: responsive app-shell and module styling.
- `test/material-receipts.test.mjs`: receipt-total regression tests.
- `test/project-ledger.test.mjs`: project ledger aggregation tests.
- `public/manus-routes.json`: route inventory.
- `requirements.md`: product requirements and prototype boundaries.

## Runtime and persistence
A single Next.js dev process on port 3000, managed by Webdev. Data uses one namespaced browser localStorage record. Seed data is available on first launch and editable in the current browser only. Project worker assignments, attendance logs, and vehicle logs are arrays in the same local workspace; expenses and material lines remain project-linked transactions. Legacy material opening/minimum fields are discarded on load/import while receipt and site-use transactions are preserved. DOCX/PDF files are generated in the browser with `docx` and `jspdf`; static export remains compatible because browser storage is accessed in client effects.
