# ContactKit

**Clean. Compare. Connect.**

ContactKit is a free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. ContactKit is designed to make these common tasks easier while keeping contact data on the user's device.

## Tools

The Email Formatter is implemented. The Contact Card Generator and Contact Book Comparison are still in development.

- **Email Formatter** — Paste email lists or import CSV/XLSX files locally, choose worksheets and map columns, review validation and duplicates, sort and deduplicate output, copy with a chosen separator, and download CSV/XLSX.
- **Contact Card Generator** — Create contacts manually or in bulk, preview them, and export individual or combined vCard files, including a ZIP archive.
- **Contact Book Comparison** — Compare an existing VCF contact book with incoming contacts, review exact and possible matches and conflicts, select new contacts, and export VCF or CSV results.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Comprehensive WCAG AA contrast verification across all theme states is pending the v0.9 accessibility review.

## Development status

Milestones **v0.2 — Website Foundation**, **v0.3 — Contact Data Model**, and **v0.4 — Email and Data Formatter** are implemented. The current Vitest suite passes 35 tests, and `npm.cmd run build` succeeds. Manual browser acceptance checks and comprehensive WCAG AA contrast verification remain pending; automated results do not imply those checks passed. **v0.5 — Contact Card Generator** is next.

## Planned technology

React, TypeScript, Vite, and Tailwind CSS are the application stack. Vitest is used for automated tests. Papa Parse 5.7.2 (MIT, npm) handles CSV, and SheetJS Community Edition 0.20.3 (Apache-2.0, official SheetJS CDN tarball) handles XLSX. Papa Parse TypeScript declarations 5.5.3 are a development dependency. JSZip remains planned for archives. The formatter accepts files up to 10 MiB, 50,000 rows, and 100 columns. GitHub Pages is the planned free hosting platform.

Run `npm.cmd test` for a single test run or `npm.cmd run test:watch` for watch mode. Email normalization trims surrounding whitespace and lowercases only the domain; it preserves local-part case, aliases, and dots. Phone normalization removes common separators and retains leading plus signs, leading zeros, and recognized extensions. Validation checks common syntax only: it does not establish email deliverability, full RFC compliance, or real phone number assignment or regional validity. Phone country codes are not inferred. Original values are retained.

## Privacy and cost commitments

The Email Formatter reads and processes contact data in browser memory. It does not automatically persist data or make runtime network requests for contact processing. Explicit user-initiated downloads and clipboard copies place data under the user's control outside the app. The other tools must follow the same privacy requirements as they are implemented. Testing and demonstrations use fictional contacts; the project avoids paid APIs, hosting, and subscription requirements.

## Development status

See [ROADMAP.md](ROADMAP.md) for milestone progress and [REQUIREMENTS.md](REQUIREMENTS.md) for product scope and acceptance criteria.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product requirements](REQUIREMENTS.md)
- [Development roadmap](ROADMAP.md)

## Author

**Isabelle Connealy**
