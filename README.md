# ContactKit

**Clean. Compare. Connect.**

ContactKit is a planned free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. This is the product motivation for ContactKit, which is intended to make these common tasks easier while keeping contact data on the user's device.

## Core tools in development

The website foundation and placeholder pages are in place. The tool workflows below are not implemented yet.

- **Email and Data Formatter** — Paste or import contact data, map fields, review and clean records, compare email values, manage duplicates, sort, copy email lists, and export CSV or XLSX.
- **Contact Card Generator** — Create contacts manually or in bulk, preview them, and export individual or combined vCard files, including a ZIP archive.
- **Contact Book Comparison** — Compare an existing VCF contact book with incoming contacts, review exact and possible matches and conflicts, select new contacts, and export VCF or CSV results.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Comprehensive WCAG AA contrast verification across all theme states is pending the v0.9 accessibility review.

## Development status

Milestone **v0.2 — Website Foundation** is complete. It provides the responsive application shell, hash navigation, homepage, and three tool placeholder pages. The owner reports 22/22 manual checks passing. This report covers the website foundation; it does not mean the tool workflows are implemented. **v0.3 — Contact Data Model** is next.

## Planned technology

React, TypeScript, Vite, and Tailwind CSS are the planned application stack. Planned data and test libraries include Papa Parse for CSV, SheetJS Community Edition for spreadsheets, JSZip for archives, and Vitest for automated tests. Dependencies will be reviewed for licensing, security, compatibility, and cost before installation. GitHub Pages is the planned free hosting platform.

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
