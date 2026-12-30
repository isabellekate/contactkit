# Changelog

## 1.0.1 — Patch release

- Fixed CSV and XLSX imports of spreadsheet-protected international phone numbers. The protective apostrophe is recognized for phone normalization, validation, and comparison while the original imported value remains visible.
- Kept spreadsheet formula injection protections in place for CSV and XLSX exports.
- Added 11 regression tests covering downloadable sample round trips, phone protection and validation, and comparison outcomes. All 95 automated tests pass.
- Known format difference: CSV import skips wholly blank rows; XLSX import retains them. Email sample totals can therefore differ by one empty row after reimport.
- Production verification of v1.0.1 is pending. Existing verification limitations remain: full screen-reader testing, external contact-application compatibility, peak-memory testing, and individual production checks have not been completed.

## 1.0.0 — Public release

- Released ContactKit with Email Formatter, Contact Cards, and Contact Comparison workflows.
- Added local CSV, XLSX, and VCF import/export workflows, fictional sample data, validation, comparison, and formula-protected spreadsheet exports.
- Contact data processing remains local to the browser, with no app persistence, analytics, or contact-data transmission.
- GitHub Actions reported successful build and deployment; separate production checks remained outstanding.
