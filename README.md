# ContactKit

**Clean. Compare. Connect.**

ContactKit is a planned free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. This is the product motivation for ContactKit, which is intended to make these common tasks easier while keeping contact data on the user's device.

## Core tools in development

The website foundation and placeholder pages are in place. Shared contact data types and processing utilities are implemented; the tool workflows below are not implemented yet.

- **Email and Data Formatter** — Paste or import contact data, map fields, review and clean records, compare email values, manage duplicates, sort, copy email lists, and export CSV or XLSX.
- **Contact Card Generator** — Create contacts manually or in bulk, preview them, and export individual or combined vCard files, including a ZIP archive.
- **Contact Book Comparison** — Compare an existing VCF contact book with incoming contacts, review exact and possible matches and conflicts, select new contacts, and export VCF or CSV results.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Comprehensive WCAG AA contrast verification across all theme states is pending the v0.9 accessibility review.

## Development status

Milestones **v0.2 — Website Foundation** and **v0.3 — Contact Data Model** are complete. v0.3 adds a shared TypeScript contact model, pure normalization and validation utilities, fictional fixtures, and Vitest setup. The test suite has 23 passing tests and `npm.cmd run build` succeeds. An earlier `npm.cmd audit` reported zero vulnerabilities. These checks cover the foundation and utilities; they do not mean the tool workflows are implemented. **v0.4 — Email and Data Formatter** is next.

## Planned technology

React, TypeScript, Vite, and Tailwind CSS are the application stack. Vitest is installed for automated tests. Planned data libraries include Papa Parse for CSV, SheetJS Community Edition for spreadsheets, and JSZip for archives. Dependencies will be reviewed for licensing, security, compatibility, and cost before installation. GitHub Pages is the planned free hosting platform.

Run `npm.cmd test` for a single test run or `npm.cmd run test:watch` for watch mode. Email normalization trims surrounding whitespace and lowercases only the domain; it preserves local-part case, aliases, and dots. Phone normalization removes common separators and retains leading plus signs, leading zeros, and recognized extensions. Validation checks common syntax only: it does not establish email deliverability, full RFC compliance, or real phone number assignment or regional validity. Phone country codes are not inferred. Original values are retained.

## Privacy and cost commitments

Contact processing is intended to happen locally in the browser. The app will not automatically persist contact information or transmit it to external services, and will not add a backend, database, accounts, analytics, or tracking. Explicit user-initiated downloads and clipboard copies are allowed and place data under the user's control outside the app. Testing and demonstrations will use fictional contacts. The project will avoid paid APIs, hosting, and subscription requirements.

These are project requirements for the planned product, not claims about functionality already available.

## Development status

See [ROADMAP.md](ROADMAP.md) for milestone progress and [REQUIREMENTS.md](REQUIREMENTS.md) for product scope and acceptance criteria.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product requirements](REQUIREMENTS.md)
- [Development roadmap](ROADMAP.md)

## Author

**Isabelle Connealy**
