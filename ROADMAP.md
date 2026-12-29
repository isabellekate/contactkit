# ContactKit — Development Roadmap

**Current milestone — v1.0 · Next**

[AGENTS.md](AGENTS.md) defines how we work. [REQUIREMENTS.md](REQUIREMENTS.md) defines what the product must do and how to verify it. This roadmap sequences the work. A checked box records a completed task. A requirement ID indicates relevant scope, which may span several milestones.

## Milestone completion process

Work on one approved milestone at a time. Apply the first six steps to each separately approved task within it.

1. Explain the implementation plan, affected files, open decisions, and proposed checks.
2. Obtain approval for the scope before making changes.
3. Implement only the approved scope.
4. Run relevant tests and validation. Report results, failures, and checks that could not run.
5. Explain changed files, technical decisions, and unfamiliar concepts.
6. Give the project owner time to review and manually test the results. Address feedback within the approved scope.
7. Obtain explicit approval before committing and pushing. Verify the approved Git operations succeeded.
8. Update checkboxes and milestone status from verified results. Mark a milestone complete only when its checklist, definition of done, and review process are satisfied.
9. Stop. Wait for separate approval before starting the next milestone.

Listing a task here grants no permission to install packages, change branches, publish, deploy, or perform destructive operations.

## Requirements alignment and open decisions

No requested milestone requires dropping a product requirement. The following timing and scope questions affect implementation.

- **Dependency review.** Waiting until v1.0 for the first license review would conflict with TEC-01. Before each installation, document version, source, need, licensing, security, compatibility, cost, and outcome. Resolve blockers first. Repeat the license review at release.
- **Privacy and safety.** The app must not automatically persist or externally transmit contact data. Explicit user-initiated downloads and clipboard copies are allowed and place data under user control outside the app. Apply SEC-01 through SEC-07 as features are built. Keep working contact data in browser memory, support clearing imported data, and use fictional examples throughout. Protect spreadsheet exports starting in v0.4 and reports in v0.8. Repeat the checks in v0.9.
- **Comparison scope.** v0.7 flags repeated identifiers within incoming records for review. Each incoming record receives one classification. Detection never authorizes deletion or automatic merging of uncertain matches.
- **Acceptance decisions.** Resolve the open questions at the end of REQUIREMENTS.md before implementing affected behavior. In particular, agree on browser and accessibility targets, normalization rules, file limits, vCard versions and target applications, and report scope. Define dataset sizes and performance targets before v0.9. The requirements give no speed threshold.
- **Release scope.** OUT-01 through OUT-05 remain excluded. The open-source license choice needs review against dependency terms. Public access under REL-07 can be verified only after approved deployment.

## v0.1 — Project Setup and Documentation

**Status** — Complete

**Objective** — Establish the workspace, collaboration rules, and an agreed baseline for development.

**Dependencies** — None.

**Requirement IDs** — TEC-01, TEC-06, CON-01, CON-03.

### Task checklist

- [x] Configure the development environment and verify the agreed tools and versions.
- [x] Create and configure the GitHub repository. Verify authentication, local Git identity, existing remote, and repository settings.
- [x] Establish AGENTS.md.
- [x] Establish REQUIREMENTS.md.
- [x] Establish ROADMAP.md.
- [x] Create README.md with the project purpose and current status. Add setup instructions once an application setup exists.
- [x] Review the initial documentation together for consistency and working links.
- [x] With explicit approval, make the initial Git commit and push it to GitHub. Verify the approved Git operations succeeded.

**Definition of done** — The environment and repository are verified, all four documents have been reviewed, and the approved initial commit is visible on the intended GitHub branch. Environment, repository, authentication, local Git identity, documentation verification, and the initial commit and push are complete.

**Key concepts to learn** — How a local repository relates to a remote, how commits differ from pushes, and how acceptance criteria guide implementation.

## v0.2 — Website Foundation

**Status** — Complete

**Objective** — Give visitors a consistent, accessible way to find each tool.

**Dependencies** — v0.1 provides the documented workspace and scope.

**Requirement IDs** — PRD-01, PRD-02, UI-01 through UI-06, TEC-01, TEC-02, TEC-07, CON-02.

### Task checklist

- [x] Initialize React, TypeScript, and Vite after dependency review.
- [x] Configure Tailwind CSS and the shared theme tokens.
- [x] Add five selectable themes (Sunset, Ocean, Sage, Lavender, and Midnight), with Sunset as the default and in-memory-only selection that resets on reload.
- [x] Organize the project directories for shared components, processing utilities, and individual tools.
- [x] Build a responsive application layout with hash navigation and browser back/forward support.
- [x] Create the homepage with the product name, tagline, tool links, and development status.
- [x] Create placeholder pages for the formatter, card generator, and contact comparison tool; tool processing remains unimplemented.
- [x] Build reusable controls with accessible labels and visible keyboard focus.
- [x] Add five in-memory selectable themes with Sunset as the default.

**Definition of done** — Type checking and the production build pass. The owner reports 22/22 manual checks passing for the website foundation and theme interactions. Comprehensive WCAG AA contrast verification remains pending in v0.9. Tool processing functionality is not part of this milestone and remains unimplemented.

**Key concepts to learn** — React components and props, TypeScript type checking, Vite builds, responsive CSS, and keyboard focus.

## v0.3 — Contact Data Model

**Status** — Complete

**Objective** — Give all three tools consistent ways to represent, validate, and compare contact fields.

**Dependencies** — v0.2 provides the TypeScript project and shared directories.

**Requirement IDs** — FMT-03 through FMT-06, CRD-01, CMP-02, SEC-07, TEC-01, TEC-05, CON-02, REL-06.

### Task checklist

- [x] Define shared TypeScript interfaces and types for contact fields, optional names, repeated email and phone values, and validation results.
- [x] Implement email and phone normalization while preserving source values.
- [x] Implement field validation with useful error details.
- [x] Create shared processing functions independent of React.
- [x] Create fictional datasets with valid, missing, malformed, and duplicate values.
- [x] Configure Vitest and test the core utilities (23 tests pass).

**Definition of done** — `npm.cmd test` passes 23 tests covering valid and invalid fields, email and phone variants, and unchanged source values. `npm.cmd run build` succeeds. Tests run without rendering a page.

**Key concepts to learn** — Interfaces and optional fields, normalization versus validation, pure functions, and repeatable test inputs.

## v0.4 — Email and Data Formatter

**Status** — Complete (implementation and automated checks; manual browser acceptance remains pending)

**Objective** — Turn pasted or imported contacts into reviewed, cleaned lists and files.

**Dependencies** — v0.2 supplies shared controls. v0.3 supplies contact types, validation, and tests.

**Requirement IDs** — FMT-01 through FMT-11, UI-04 through UI-06, SEC-01 through SEC-07, TEC-01, TEC-03, REL-02 through REL-06.

### Task checklist

- [x] Accept pasted email lists separated by commas, semicolons, tabs, and line breaks.
- [x] Add local CSV import/export with Papa Parse 5.7.2 (MIT, npm) and XLSX import/export with SheetJS CE 0.20.3 (Apache-2.0, official CDN tarball); add @types/papaparse 5.5.3 (MIT) for development.
- [x] Map columns, preview original values, select worksheets, and clear in-memory imported data.
- [x] Normalize and validate emails, mark duplicate entries, and optionally deduplicate and sort output while retaining row associations.
- [x] Show input, valid, invalid, empty, duplicate, and output counts.
- [x] Copy email lists with comma, semicolon, or newline separators and handle clipboard denial.
- [x] Export reviewed CSV and XLSX files with formula injection protection.
- [x] Add automated coverage for malformed files, leading-zero text, mapping, limits, duplicate behavior, exports, and clipboard errors.

**Definition of done** — The formatter interface and utilities are implemented. The full automated suite passes 35 tests and the production build succeeds. Manual browser checks for clipboard, reopened exports, responsive behavior, all themes, privacy inspection, and accessibility remain pending; no manual acceptance result is claimed here.

**Key concepts to learn** — File parsing, column mapping, state derived from user choices, clipboard permissions, and spreadsheet formula injection.

## v0.5 — Contact Card Generator

**Status** — Complete (automated checks and production build; manual acceptance remains pending)

**Objective** — Create and preview contacts individually or in bulk and download portable contact cards.

**Dependencies** — v0.3 supplies the contact model. v0.4 supplies reusable CSV and XLSX import and mapping needed for bulk contact creation. Define the shared vCard standard and fictional fixtures before implementing VCF generation.

**Requirement IDs** — CRD-01 through CRD-08, UI-04 through UI-06, SEC-01 through SEC-05, SEC-07, TEC-01, TEC-03, TEC-04, REL-02 through REL-06.

### Task checklist

- [x] Build manual contact creation for all supported Contact fields, including repeated labeled email and phone values.
- [x] Generate cards in bulk using shared local CSV and XLSX import, worksheet selection, preview, and column mapping utilities.
- [x] Preview contacts with validation status and details, paginate results, edit manual contacts, remove contacts, and clear in-memory data.
- [x] Establish vCard 3.0 generation and fictional test fixtures.
- [x] Generate individual and combined VCF downloads and ZIP archives of individual VCFs using fflate 0.8.4 with distinct sanitized filenames.
- [x] Test formatting, Unicode, special characters, multiline notes, repeated names, validation, mapping, pagination, and ZIP generation.
- [ ] Manually verify compatibility in agreed contact applications, privacy behavior, accessibility, and responsive behavior across themes.

**Definition of done** — Core v0.5 functionality is implemented. The full automated suite passes 48 tests and the production build succeeds. Manual contact-application compatibility, privacy, responsive, and accessibility checks remain pending. Imported-contact editing was deferred to and completed in v0.8; source rows remain unchanged. These automated results do not claim the pending manual checks passed.

**Key concepts to learn** — Serialization (turning records into file text), escaping special characters, browser downloads, and archive filenames.

## v0.6 — Contact Book Import

**Status** — Complete (utilities, interface, automated checks, and production build; manual acceptance remains pending)

**Objective** — Load two separate sources for comparison while preserving the originals.

**Dependencies** — v0.3 provides the model, v0.4 provides CSV and XLSX readers, and v0.5 establishes shared vCard standards and fictional fixtures used by comparison imports.

**Requirement IDs** — CMP-01, CMP-02, CMP-09, UI-05, UI-06, SEC-01 through SEC-05, SEC-07, TEC-03, REL-02, REL-05, REL-06.

### Task checklist

- [x] Parse individual and combined VCF files with vCard 2.1, 3.0, and 4.0 common fields, repeated email/phone values, folded lines, Unicode, and common text/quoted-printable encodings.
- [x] Import the existing contact book from VCF and keep it separate from incoming data in browser memory.
- [x] Import incoming CSV, XLSX, and VCF records with worksheet selection and tabular field mapping, including multiple email and phone columns.
- [x] Show file names, counts, paginated previews, validation errors, malformed records, unsupported encodings, and skipped-field diagnostics; allow independent clear and replacement.
- [x] Enforce 10 MiB and 50,000 row/contact limits, plus the existing 100-column tabular limit; test malformed input and VCF generation-to-import round trips.
- [x] Run the full Vitest suite (53 tests) and production build successfully.

**Definition of done** — Existing VCF and incoming CSV/XLSX/VCF datasets load independently in browser memory with the expected mapped records, recoverable diagnostics, limits, and previews. Automated tests pass (53 tests) and the production build succeeds. VCF support covers common fields rather than full RFC compliance; base64 encoded contact fields are reported and skipped. Manual browser, privacy, accessibility, and target-application checks remain pending. No comparison or matching behavior is implemented; that is v0.7.

**Key concepts to learn** — Parsing structured text, preserving record origins, testing exported files by reading them back, and recovering from invalid inputs.

## v0.7 — Contact Comparison Engine

**Status** — Complete (engine, interface, automated checks, and production build; manual acceptance remains pending)

**Objective** — Classify contacts consistently and explain which fields support each result.

**Dependencies** — v0.3 provides normalization and tests. v0.6 provides separate contact collections.

**Requirement IDs** — CMP-02 through CMP-06, CMP-09, CON-02, TEC-05, REL-06.

### Task checklist

- [x] Implement indexed matching using normalized emails, phones, and name candidates.
- [x] Classify incoming records as Existing, New, Possible Match, Conflict, or Invalid, with human-readable reasons and matched contact IDs.
- [x] Identify repeated incoming identifiers, multiple candidates, and conflicting identity evidence while retaining source values.
- [x] Add comparison results with summary counts, pagination, classification filtering, search, and matched-contact inspection.
- [x] Invalidate displayed results when either source dataset or incoming mapping changes; include loading, empty, and error states.
- [x] Test classifications, ambiguous matches, duplicate identifiers, empty datasets, multiple values, and immutability with fictional fixtures.
- [x] Run the full Vitest suite (64 tests) and production build successfully.

**Definition of done** — The engine and comparison results interface are implemented. All 64 automated tests passed at v0.7. Processing remains local and source contacts are unchanged. Contact editing, selection, and selective VCF/CSV exports were deferred to and completed in v0.8. Manual browser, privacy, accessibility, responsive, and target-application checks remain pending.

**Key concepts to learn** — Matching rules, lookup tables, ambiguous identifiers, and testing business logic separately from React.

## v0.8 — Comparison Interface and Export

**Status** — Complete (implementation, 76 automated tests, production build, and nine manual functional tests; browser acceptance remains pending)

**Objective** — Let users review matches and conflicts before choosing what to export.

**Dependencies** — v0.4 supplies protected CSV export, v0.5 supplies VCF generation, v0.6 supplies imports, and v0.7 supplies classifications.

**Requirement IDs** — CMP-01 through CMP-09, UI-02 through UI-06, SEC-01 through SEC-07, REL-01 through REL-06.

### Task checklist

- [x] Complete comparison workflow polish and confirm source clearing behavior.
- [x] Explain that result categories are mutually exclusive and reconcile summary counts.
- [x] Support review, selection, and deselection of individual contacts. Require review for possible matches, conflicts, and flagged duplicates, including New-classified duplicates. Existing and Invalid results have no review-to-select control.
- [x] Edit incoming comparison results inline and revalidate/recalculate from working copies. Restore original source values.
- [x] Complete deferred v0.5 imported-contact editing inline in the Contact Card Generator, with working copies and restoration.
- [x] Show conflicting values side by side and clearly distinguish uncertain matches.
- [x] Export selected eligible contacts as combined VCF and individual VCFs in ZIP, using working-copy values and rechecking eligibility at export.
- [x] Export a formula-protected CSV report containing all incoming contacts, classifications, match reasons, matched contact details, duplicate flags, and selection status.
- [x] Use the shared themed file upload component across all three tools, with format and size guidance, successful import status and counts, Replace File, and Clear File actions.
- [x] Place contact editors directly beneath the selected result row or card, with one active editor and Save/Cancel controls.

**Definition of done** — Comparison results reconcile at 2 Existing, 4 New, 4 Possible Match, 1 Conflict, and 1 Invalid. The full suite passes 76 tests, the production build succeeds, and `git diff --check` is clean. Nine manual functional tests are confirmed. Browser acceptance, responsive and keyboard acceptance, privacy inspection, WCAG AA contrast checks, and target-application compatibility are not claimed and remain v0.9 work.

**Key concepts to learn** — Selection state, deriving totals from records, accessible data tables, and testing a complete workflow.

## v0.9 — Testing and Refinement

**Status** — Complete

**Objective** — Verify the three tools together and independently, then fix defects before release.

**Dependencies** — v0.2 through v0.8 provide the interface, processing functions, and complete workflows.

**Requirement IDs** — PRD-02, FMT-01 through FMT-11, CRD-01 through CRD-08, CMP-01 through CMP-09, UI-01 through UI-06, SEC-01 through SEC-07, TEC-05, REL-01 through REL-06. REL-07 public hosting verification carries forward to v1.0.

### Completed checklist

- [x] Run the full Vitest suite: 84 tests pass.
- [x] Run the production build successfully and `git diff --check` cleanly.
- [x] Audit application code for network requests, analytics, storage, contact logging, and persistence; no application contact-data transmission, analytics, tracking cookies, or browser storage were found.
- [x] Confirm manual network, storage, and refresh privacy checks: contact processing stays local, app storage remains empty, and refresh clears in-memory working data.
- [x] Verify tested WCAG AA contrast combinations across all five themes. Text and button states pass 4.5:1; focus, border, and non-text indicators pass 3:1.
- [x] Complete UI polish, mobile responsiveness, keyboard labels and focus improvements, and user-confirmed final browser functionality.
- [x] Add Privacy & Security, Help & FAQ, and About pages, plus fictional sample datasets, sample actions, and generated sample downloads.
- [x] Cover filename sanitization, spreadsheet formula protection, and sample expected results with automated tests.
- [x] Run synthetic import, normalization, and comparison measurements at 10,000 and 49,999 records.

**Verification limits** — Synthetic timings do not establish peak-memory use or performance for every browser or workbook size. Full screen-reader testing, external contact application compatibility, peak-memory testing, and production hosting verification remain unverified and carry forward to v1.0. npm audit reported zero vulnerabilities at the time of the audit.

**Definition of done** — Completed v0.9 implementation and checks are recorded above. User-confirmed browser functionality and manual network, storage, and refresh checks are confirmed. Unverified release checks remain explicitly assigned to v1.0.
## v1.0 — Public Release

**Status** — Complete; deployed to GitHub Pages

**Objective** — Publish a free, verified static application and a portfolio-ready source repository.

**Dependencies** — v0.1 establishes the repository and documentation. v0.9 is complete; v1.0 verifies deployment, public source readiness, and remaining external compatibility checks.

**Requirement IDs** — PRD-01, PRD-02, SEC-01 through SEC-07, TEC-01 through TEC-07, CON-01 through CON-03, OUT-01 through OUT-05, REL-01 through REL-07.

### Task checklist

- [x] Update user and developer documentation and document clean-checkout commands; clean-checkout verification remains pending.
- [x] Recheck dependency license metadata and retain runtime third-party license texts and attributions.
- [x] Add the MIT license for ContactKit without relicensing third-party code.
- [x] Perform the read-only pre-publication security and privacy review; no committed secrets or real contact datasets were found in locally available history. Review limitations and release recommendations were reported with the release-preparation work.
- [x] Prepare the repository for public visibility and obtain approval before publication.
- [x] Configure the Vite project base and GitHub Actions workflow for GitHub Pages.
- [x] Enable GitHub Pages with GitHub Actions as the publishing source in repository settings.
- [x] Deploy from `main`; GitHub Actions reported successful build and deployment, and the developer reports that the live website works.
- [ ] Complete and record production checks for assets, navigation, and all three workflows on signed-out mobile and desktop browsers.
- [ ] Complete full screen-reader testing and external contact-application compatibility checks.
- [ ] Complete peak-memory testing.
- [ ] Update the affected GitHub Actions versions or runtime configuration to address the Node.js runtime deprecation warning.
- [ ] Prepare portfolio descriptions and screenshots using only fictional contacts.
- [ ] Create the v1.0 release with explicit approval.

**Definition of done** — ContactKit 1.0.0 is deployed to GitHub Pages. GitHub Actions reported successful build and deployment, and the developer reports that the live website works. Full screen-reader testing, external contact-application compatibility, peak-memory testing, and individual production checks remain open. The GitHub Actions Node.js runtime deprecation warning is a maintenance item.

**Key concepts to learn** — Open-source licensing, static hosting paths, deployment verification, release tags, and reproducible builds.
