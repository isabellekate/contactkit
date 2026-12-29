# ContactKit

**Clean. Compare. Connect.**

ContactKit is a free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. ContactKit is designed to make these common tasks easier while keeping contact data on the user's device.

## Tools

The Email Formatter, Contact Card Generator, and v0.7 Contact Comparison Engine are implemented. The comparison tool loads separate existing and incoming datasets, classifies incoming contacts, and supports review in the browser.

- **Email Formatter** — Paste email lists or import CSV/XLSX files locally, choose worksheets and map columns, review validation and duplicates, sort and deduplicate output, copy with a chosen separator, and download CSV/XLSX.
- **Contact Card Generator** — Create contacts manually or import CSV/XLSX locally, map fields including multiple labeled email and phone columns, review and validate paginated previews, and export individual or combined vCard files or a ZIP archive. Imported source rows remain unchanged; editing imported contacts is deferred to v0.8.
- **Contact Book Comparison** — Load an existing VCF contact book and a separate incoming CSV, XLSX, or VCF dataset. Compare locally and review Existing, New, Possible Match, Conflict, and Invalid results with counts, reasons, contact IDs, duplicate flags, and expandable matched-contact details. Filter by classification, search names/emails/phones, and page through results. CSV/XLSX imports support worksheet selection and field mapping, including multiple email and phone columns. Editing, merging, selection, and exports are deferred to v0.8.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Comprehensive WCAG AA contrast verification across all theme states is pending the v0.9 accessibility review.

## Development status

Milestones **v0.2 — Website Foundation** through **v0.7 — Contact Comparison Engine** are implemented. The comparison engine indexes normalized email, phone, and name values. Exact normalized email/phone matches can be Existing when identity evidence does not conflict. Similar names, email candidates that differ by letter case, local/international phone variants, and repeated incoming identifiers are review candidates. Identifiers pointing to multiple existing records or conflicting name evidence are Conflict. Invalid incoming contacts are reported separately. Names alone are never exact identifiers, phone country codes are not inferred, and uncertain records are never merged automatically. Matching heuristics do not establish identity, deliverability, or regional phone validity. Results include summary counts, filtering, search, pagination, reasons, IDs, and matched-contact inspection. Contact processing stays browser-local and source records remain unchanged. VCF import supports vCard 2.1, 3.0, and 4.0 common fields, folded lines, Unicode, and selected common encodings. Unsupported encoded fields and malformed records are reported; base64 contact fields are not supported. Imports are limited to 10 MiB and 50,000 rows or contacts; CSV/XLSX files are also limited to 100 columns. The full Vitest suite passes 64 tests and `npm.cmd run build` succeeds. Manual browser acceptance, contact-application compatibility, privacy inspection, and comprehensive WCAG AA contrast checks remain pending. **v0.8 — Comparison Interface and Export** is next; contact selection and VCF/CSV comparison exports are not implemented.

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
