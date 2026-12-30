# ContactKit

**Clean. Compare. Connect.**

**Version 1.0.1 — patch release prepared; production verification pending**

**Live website: [https://isabellekate.github.io/contactkit/](https://isabellekate.github.io/contactkit/)**

ContactKit is a free, privacy-first, browser-based toolkit for formatting, cleaning, comparing, and exporting contact information. It is designed for students, professionals, organization leaders, businesses, and anyone who manages contacts, with no technical expertise required.

## The problem

Contact lists often arrive in inconsistent formats, contain duplicate or incomplete records, and are difficult to compare safely. ContactKit is designed to make these common tasks easier while keeping contact data on the user's device.

## Tools

The Email Formatter, Contact Card Generator, and Contact Book Comparison are implemented. Contact data stays in browser memory.

- **Email Formatter** — Paste email lists or import CSV/XLSX files locally, choose worksheets and map columns, review validation and duplicates, sort and deduplicate output, copy with a chosen separator, and download CSV/XLSX.
- **Contact Card Generator** — Create contacts manually or import CSV/XLSX locally, map fields including multiple labeled email and phone columns, and review validated previews. Imported contacts can be edited inline using browser-memory working copies, revalidated, and restored to imported values. Export individual or combined vCards or a ZIP archive.
- **Contact Book Comparison** — Load separate existing VCF and incoming CSV, XLSX, or VCF datasets. Review Existing, New, Possible Match, Conflict, and Invalid results with counts, reasons, duplicate flags, and matched-contact details. Edit incoming contacts inline, revalidate them, restore imported values, and recalculate comparison results. Select New contacts directly. Possible matches, conflicts, and flagged duplicates require an explicit review acknowledgement, including duplicates classified New. Existing and Invalid contacts cannot be selected for contact downloads. Download selected eligible contacts as a combined VCF or individual VCFs in a ZIP. Download a formula-protected CSV report covering all incoming contacts and their classifications, reasons, matched details, duplicate flags, and selection status. Selection stays consistent through filtering and pagination and is cleared when relevant source data or matching evidence changes.
- **Shared file upload** — The themed, keyboard-accessible picker lists supported formats and size limits, then shows the imported filename, status, and record count with Replace File and Clear File actions. It supports same-file reimports, worksheet changes, and existing validation and mapping flows.

## Themes

The website offers five selectable themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. Theme changes apply immediately and remain in memory only; reloading returns to Sunset. Automated contrast checks cover primary, secondary, and accent text (minimum 4.5:1), button text including hover, disabled text, focus and border indicators (minimum 3:1), and status text across all five themes. All tested combinations pass those thresholds; full screen-reader testing remains unverified.

## Development status

Milestones **v0.2 through v1.0** are complete. Version **1.0.0** was deployed to GitHub Pages; GitHub Actions reported successful build and deployment, and the developer reports that the live site works. ContactKit **1.0.1** is a patch release with a fix for importing spreadsheet-protected international phone numbers. Formula injection protections remain enabled, and original imported values remain available for review. The 1.0.1 suite passes 95 tests, including 11 additional regression tests, and the production build succeeds; `npm audit` reported zero known vulnerabilities and `git diff --check` passed. Production verification of 1.0.1 is pending. See [CHANGELOG.md](CHANGELOG.md) for release details. User-confirmed final browser functionality covers the three tools and their sample workflows. The application-code privacy audit found no contact-data network requests, analytics, tracking cookies, or browser storage; manual network, storage, and reload checks confirmed local processing, no app persistence, and cleared in-memory data after refresh. Synthetic performance tests cover CSV and VCF imports and normalization/comparison at 10,000 and 49,999 records. They do not measure peak memory, browser-specific responsiveness, or all workbook sizes. Filename sanitization and spreadsheet formula protection are covered by automated tests. The **Privacy & Security**, **Help & FAQ**, and **About** pages are available. Fictional sample data is included for all tools, with CSV/XLSX/VCF downloads where applicable. Full screen-reader testing, external contact-application compatibility, and peak-memory testing remain unverified. Matching heuristics do not establish identity, deliverability, or regional phone validity. VCF support covers common fields and is not fully RFC-compliant. Imports are limited to 10 MiB and 50,000 rows or contacts; tabular files are also limited to 100 columns. CSV import drops wholly blank rows, while XLSX import retains blank rows.

## Planned technology

React, TypeScript, Vite, and Tailwind CSS are the application stack. Vitest is used for automated tests. Papa Parse 5.7.2 (MIT, npm) handles CSV, SheetJS Community Edition 0.20.3 (Apache-2.0, official SheetJS CDN tarball) handles XLSX, and fflate 0.8.4 (MIT, npm) generates ZIP archives locally. Papa Parse TypeScript declarations 5.5.3 are a development dependency. Third-party runtime license texts and attributions are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and `public/THIRD_PARTY_LICENSES/`, and are included in the Pages build. ContactKit itself is licensed under the [MIT License](LICENSE). Imports are limited to 10 MiB and 50,000 rows or contacts; tabular files are limited to 100 columns. GitHub Pages is the intended free hosting platform.

Run `npm.cmd test` for a single test run or `npm.cmd run test:watch` for watch mode. Email normalization trims surrounding whitespace and lowercases only the domain; it preserves local-part case, aliases, and dots. Phone normalization removes common separators and retains leading plus signs, leading zeros, and recognized extensions. Validation checks common syntax only: it does not establish email deliverability, full RFC compliance, or real phone number assignment or regional validity. Phone country codes are not inferred. Original values are retained.

## Privacy and cost commitments

All implemented tools process contact data in browser memory without automatic persistence or runtime contact-data network requests. Explicit user-initiated downloads and clipboard copies place data under the user's control outside the app. Testing and demonstrations use fictional contacts; the project avoids paid APIs, hosting, and subscription requirements.

## Setup and validation

Use Node.js 22 and npm. From the repository root, run:

```sh
npm ci
npm test
npm run build
npm audit
```

Vite builds the app for the `/contactkit/` project subdirectory. The application keeps its existing hash-based navigation, and sample files are generated as browser downloads.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main` and can also be started manually. GitHub Actions reported a successful build and deployment, and the developer reports that the live website works at [https://isabellekate.github.io/contactkit/](https://isabellekate.github.io/contactkit/). No additional individual production checks are claimed here.

## Maintenance

GitHub Actions has reported a Node.js runtime deprecation warning. Update the affected action versions or runtime configuration before GitHub's announced cutoff, then confirm the warning is cleared in a later workflow run.

## Development status

See [ROADMAP.md](ROADMAP.md) for milestone progress and [REQUIREMENTS.md](REQUIREMENTS.md) for product scope and acceptance criteria.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product requirements](REQUIREMENTS.md)
- [Development roadmap](ROADMAP.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)
- [MIT License](LICENSE)

## Author

**Isabelle Connealy**
