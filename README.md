# ContactKit

**Clean. Compare. Connect.**

ContactKit is a free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. ContactKit is designed to make these common tasks easier while keeping contact data on the user's device.

## Tools

The Email Formatter, Contact Card Generator, and v0.8 Contact Comparison workflow are implemented. Contact data stays in browser memory.

- **Email Formatter** — Paste email lists or import CSV/XLSX files locally, choose worksheets and map columns, review validation and duplicates, sort and deduplicate output, copy with a chosen separator, and download CSV/XLSX.
- **Contact Card Generator** — Create contacts manually or import CSV/XLSX locally, map fields including multiple labeled email and phone columns, and review validated previews. Imported contacts can be edited inline using browser-memory working copies, revalidated, and restored to imported values. Export individual or combined vCards or a ZIP archive.
- **Contact Book Comparison** — Load separate existing VCF and incoming CSV, XLSX, or VCF datasets. Review Existing, New, Possible Match, Conflict, and Invalid results with counts, reasons, duplicate flags, and matched-contact details. Edit incoming contacts inline, revalidate them, restore imported values, and recalculate comparison results. Select New contacts directly. Possible matches, conflicts, and flagged duplicates require an explicit review acknowledgement, including duplicates classified New. Existing and Invalid contacts cannot be selected for contact downloads. Download selected eligible contacts as a combined VCF or individual VCFs in a ZIP. Download a formula-protected CSV report covering all incoming contacts and their classifications, reasons, matched details, duplicate flags, and selection status. Selection stays consistent through filtering and pagination and is cleared when relevant source data or matching evidence changes.
- **Shared file upload** — The themed, keyboard-accessible picker lists supported formats and size limits, then shows the imported filename, status, and record count with Replace File and Clear File actions. It supports same-file reimports, worksheet changes, and existing validation and mapping flows.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Comprehensive WCAG AA contrast verification across all theme states is pending the v0.9 accessibility review.

## Development status

Milestones **v0.2 — Website Foundation** through **v0.8 — Comparison Interface and Export** are implemented. Comparison test results are 2 Existing, 4 New, 4 Possible Match, 1 Conflict, and 1 Invalid. The full Vitest suite passes 76 tests, the production build succeeds, and `git diff --check` is clean. Nine manual functional tests are confirmed. Browser acceptance, contact-application compatibility, privacy inspection, responsive and keyboard acceptance, and comprehensive WCAG AA contrast checks have not been confirmed and remain v0.9 work. Matching heuristics do not establish identity, deliverability, or regional phone validity. No contacts are automatically merged, and source files remain unchanged. VCF import supports vCard 2.1, 3.0, and 4.0 common fields, folded lines, Unicode, and selected common encodings. Unsupported encoded fields and malformed records are reported; base64 contact fields are not supported. Imports are limited to 10 MiB and 50,000 rows or contacts; CSV/XLSX files are also limited to 100 columns. **v0.9 — Testing and Refinement** is next.

## Planned technology

React, TypeScript, Vite, and Tailwind CSS are the application stack. Vitest is used for automated tests. Papa Parse 5.7.2 (MIT, npm) handles CSV, SheetJS Community Edition 0.20.3 (Apache-2.0, official SheetJS CDN tarball) handles XLSX, and fflate 0.8.4 (MIT, npm) generates ZIP archives locally. Papa Parse TypeScript declarations 5.5.3 are a development dependency. Imports are limited to 10 MiB and 50,000 rows or contacts; tabular files are limited to 100 columns. GitHub Pages is the planned free hosting platform.

Run `npm.cmd test` for a single test run or `npm.cmd run test:watch` for watch mode. Email normalization trims surrounding whitespace and lowercases only the domain; it preserves local-part case, aliases, and dots. Phone normalization removes common separators and retains leading plus signs, leading zeros, and recognized extensions. Validation checks common syntax only: it does not establish email deliverability, full RFC compliance, or real phone number assignment or regional validity. Phone country codes are not inferred. Original values are retained.

## Privacy and cost commitments

All implemented tools process contact data in browser memory without automatic persistence or runtime contact-data network requests. Explicit user-initiated downloads and clipboard copies place data under the user's control outside the app. Testing and demonstrations use fictional contacts; the project avoids paid APIs, hosting, and subscription requirements.

## Development status

See [ROADMAP.md](ROADMAP.md) for milestone progress and [REQUIREMENTS.md](REQUIREMENTS.md) for product scope and acceptance criteria.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product requirements](REQUIREMENTS.md)
- [Development roadmap](ROADMAP.md)

## Author

**Isabelle Connealy**
