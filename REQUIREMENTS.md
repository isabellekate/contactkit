# ContactKit — Product Requirements

**Clean. Compare. Connect.**

Version 1.0 scope · v0.7 Contact Comparison Engine complete; v0.8 Comparison Interface and Export next

## 1. Product overview

ContactKit is a free, privacy-first web application for formatting, cleaning, comparing, and exporting contacts. It serves students, professionals, organization leaders, businesses, and anyone managing contact information. No technical expertise is required.

Each ID identifies one requirement across planning, implementation, and testing. In the requirement tables, the last column describes what a reviewer must observe to accept it. These are release targets. Open decisions after section 10 identify where a final test needs an agreed rule or reference example.

The v0.3 shared contact model through v0.7 Contact Comparison Engine are implemented. The formatter supports pasted email lists and local CSV/XLSX import, worksheet selection, column mapping, validation, duplicate handling, sorting, clipboard output, and CSV/XLSX downloads. The card generator supports manual entry, local CSV/XLSX import and mapping, paginated validation previews, individual and combined VCF downloads, and individual VCF ZIP downloads. The comparison page loads existing VCF and incoming CSV, XLSX, or VCF datasets separately, and displays comparison counts and paginated results with classification filters, search, reasons, and matched-contact inspection. Results are Existing, New, Possible Match, Conflict, or Invalid. Normalized exact email or phone matches can be Existing when identity evidence is consistent. Similar names, case-insensitive email candidates, local/international phone variants, and repeated incoming identifiers are possible matches. Conflicting identity evidence or identifiers pointing to multiple existing contacts are conflicts. Invalid contacts are classified separately. Names alone are never exact matches, country codes are never inferred, and no contacts are automatically merged. Local/international phone detection is heuristic and can produce candidates for review. Email local-part case is preserved for exact normalization, with case-insensitive variants treated as possible matches. Original source values remain unchanged. Comparison is browser-local and does not persist contact data. VCF parsing supports versions 2.1, 3.0, and 4.0 common fields, folded lines, Unicode, quoted-printable, and common text encodings. Unsupported encodings, skipped fields, and malformed records are reported; base64 encoded fields are skipped. VCF is not fully RFC-compliant, and vCard application compatibility has not been manually verified. Imports are limited to 10 MiB and 50,000 rows or contacts; tabular files are limited to 100 columns. The full Vitest suite passes 64 tests and the production build succeeds. Manual browser acceptance, target-application compatibility, privacy inspection, and comprehensive WCAG AA contrast verification remain pending. Contact selection and comparison exports remain v0.8 work. Run tests with `npm.cmd test` or `npm.cmd run test:watch`.

Email normalization trims surrounding whitespace and lowercases only the domain, preserving local-part case, aliases, and dots. Phone normalization removes common visual separators and retains leading plus signs, leading zeros, and recognized extensions as `;ext=digits`; it does not infer country codes or silently remove unexpected characters. Email and phone validation checks common syntax only, not email deliverability, full RFC compliance, real-number assignment, or regional validity. Original source values remain preserved alongside optional normalized values.

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| PRD-01 | Identify the product consistently. | The opening screen displays “ContactKit” and “Clean. Compare. Connect.” |
| PRD-02 | Make each tool usable without technical knowledge. | A first-time reviewer can complete each workflow in REL-01 using only the on-screen guidance and fictional sample data, without writing code or consulting external documentation. |

## 2. Email and Data Formatter

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FMT-01 | Accept pasted contact information. | Pasting three supported contact records produces three preview rows without a file upload. |
| FMT-02 | Import CSV and XLSX with user-controlled column mapping. | Import the same three records in each format with columns in different orders. Mapping the source headers to contact fields produces the same values in both previews. |
| FMT-03 | Preview input and preserve original information. | Before cleanup, the preview shows the original values. After cleanup, fields outside the selected transformations retain their values, including leading zeros in text fields. |
| FMT-04 | Remove unnecessary whitespace. | A padded email loses its surrounding spaces. A name such as “Alex Lee” retains its internal word boundary. |
| FMT-05 | Normalize email addresses for comparison. | Addresses differing only in surrounding spaces or domain capitalization compare equal. Comparison alone leaves the displayed source values unchanged. |
| FMT-06 | Flag invalid email formats. | A sample containing alex@example.com and alex@ flags only the second address and identifies its record. |
| FMT-07 | Give users control over duplicate removal. | With two identical rows and one distinct row, the tool marks the pair. Keeping both yields three rows. Removing one selected copy yields two, including the distinct row. |
| FMT-08 | Sort contacts. | Sorting three distinct email addresses alphabetically produces the expected order and keeps each address paired with its original contact fields. |
| FMT-09 | Show original and cleaned record counts. | Removing one duplicate from three input rows displays an original count of 3 and a cleaned count of 2. |
| FMT-10 | Copy email lists with a chosen separator. | For valid addresses, the user can copy output separated by comma, semicolon, or line break. Clipboard permission failures provide a readable recovery message. |
| FMT-11 | Export cleaned contacts as CSV and XLSX. | User-initiated downloads contain valid reviewed rows in output order, retain original columns and text where possible, and protect formula-like values under SEC-06. |

## 3. Contact Card Generator

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| CRD-01 | Create an individual contact manually. | Without importing a file, enter first name, last name, phone number, email, organization, job title, address, website, and notes. All nine values appear in the preview. |
| CRD-02 | Create contacts in bulk with field mapping. | For both CSV and XLSX, map differently named columns to contact fields. Three valid rows produce three cards with each value assigned to the intended field. |
| CRD-03 | Preview cards before export. | A user can inspect every card and its populated fields before initiating any download in either creation workflow. |
| CRD-04 | Generate standards-compliant vCard files. | Each generated card passes validation against the agreed vCard version. Reopening a card recovers all nine populated fields, including accented text, punctuation, and multiline notes. |
| CRD-05 | Download a single card. | Selecting one of three cards downloads one .vcf file containing only that contact. |
| CRD-06 | Download a combined VCF. | Exporting three cards produces a single .vcf file with three separately readable contacts, each present once. |
| CRD-07 | Package individual VCF files in a ZIP archive. | Extracting a three-card archive yields three distinct .vcf files with one contact each, even when two contacts share a name. |
| CRD-08 | Prioritize compatibility with common contact applications. | Import fictional single and combined files into each agreed target application. Verify contact counts and compare supported fields against the preview. Record any field differences. |

## 4. Contact Book Comparison

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| CMP-01 | Load an existing VCF contact book and a separate incoming list. | Compare the same incoming records in CSV, XLSX, and VCF against one existing VCF. Each run shows the correct record count for each source. |
| CMP-02 | Normalize email and phone values for comparison. | Email variants in FMT-05 and phone numbers differing only in formatting spaces or parentheses compare equal. The original values remain available for review. |
| CMP-03 | Identify existing contacts, new contacts, possible matches, conflicts, and invalid contacts. | Every incoming contact receives one classification. Conflicts identify candidate contact IDs and human-readable evidence. |
| CMP-04 | Distinguish exact matches from uncertain matches. | An identical record is labeled exact. A designated uncertain pair is visibly labeled for review and never presented as exact. |
| CMP-05 | Display results and summary counts. | Every incoming record is accounted for in exactly one of Existing, New, Possible Match, Conflict, or Invalid. Each count equals the number of corresponding results. Users can filter by classification and search by name, email, or phone. Results are paginated and expose matching reasons and matched contact IDs. |
| CMP-06 | Allow review without automatic uncertain merges. | Users can inspect matched existing contacts beside incoming records. Possible matches, conflicts, and incoming duplicates are clearly flagged. No result is automatically merged. Selection and deselection are deferred to v0.8. |
| CMP-07 | Export selected new contacts as VCF. | Selecting two of three new contacts produces a readable .vcf containing exactly those two contacts and no existing or uncertain entries. |
| CMP-08 | Export a CSV comparison report. | Reopening the CSV shows the expected contact identifiers and outcomes for the agreed report scope. Counts match the corresponding reviewed results. |
| CMP-09 | Leave uploaded files unchanged. | Compare both source files byte for byte before and after comparison and export. Neither file changes. |

## 5. User interface

### Theme preferences

ContactKit provides five selectable visual themes: Sunset, Ocean, Sage, Lavender, and Midnight. Sunset is the default. A selected theme applies immediately and remains active while the current page is open; reloading resets the selection to Sunset. Theme preferences are held in memory only and are not written to browser storage or sent to an external service. Theme contrast verification across text, controls, focus indicators, disabled states, and alerts is pending the v0.9 accessibility review.

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| UI-01 | Use a minimal, modern, professional design with consistent shared theme tokens. | Compare all three screens side by side. Each uses the active shared theme and the same styles for equivalent buttons, inputs, headings, and status messages. The site provides Sunset, Ocean, Sage, Lavender, and Midnight themes, with Sunset as the default. |
| UI-02 | Support mobile and desktop layouts. | At mobile and desktop test widths, all three workflows remain usable without clipped controls, overlapping text, or page-wide horizontal scrolling. Wide tables may scroll within their own region. |
| UI-03 | Provide clear navigation. | From each tool, a user can identify the current tool and reach either of the other two through labeled navigation. |
| UI-04 | Provide accessible forms and keyboard navigation. | Every input has a programmatically associated accessible name. Complete each workflow by keyboard alone with visible focus, logical tab order, and no keyboard traps. |
| UI-05 | Explain empty states and errors. | Each empty tool identifies its first action. Invalid input produces a readable message identifying the problem and a recovery step. A corrected input succeeds without reloading. |
| UI-06 | Explain imports and exports. | Each file input lists its supported formats before selection. Mapping instructions explain how to assign fields. Each export control identifies the output format and what it includes. |

## 6. Privacy and security

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| SEC-01 | Process contacts entirely in the browser and never transmit contact information. | After loading the app, complete all three workflows offline. Repeat online with network inspection and verify no request contains contact data, file contents, or contact-derived identifiers. Explicit user-initiated clipboard copies and downloads are allowed. |
| SEC-02 | Do not automatically persist contact data in browser storage. | Inspect cookies, local storage, session storage, IndexedDB, and browser-managed application caches during and after use. None contain contact data. Reloading restores no contact records. Explicit user-initiated downloads and clipboard copies are allowed and place data under user control outside the app. |
| SEC-03 | Exclude accounts, backends, databases, analytics, and tracking. | Review the source, dependencies, and runtime requests. All tools work anonymously from static files with no database, application server, analytics calls, or tracking code. |
| SEC-04 | Let users clear imported data. | After importing data in each tool, use its clear option. Imported records, previews, derived results, selections, and pending exports for that data disappear and cannot be exported again without reimporting. |
| SEC-05 | Validate files and handle malformed data safely. | Reject unsupported or damaged CSV/XLSX/VCF data and files larger than 10 MiB or 50,000 rows/contacts; reject tabular files above 100 columns. VCF imports report malformed records, unsupported encodings, and skipped fields without silently discarding those diagnostics. Keep contact text inert. |
| SEC-06 | Prevent spreadsheet formula injection. | For every CSV and XLSX export, including reports, open fictional text fields beginning with =, +, -, or @ and variants with leading whitespace in the agreed spreadsheet applications. No field executes as a formula. Verify legitimate international phone numbers remain readable. |
| SEC-07 | Use only fictional contacts for tests and demonstrations. | Review every fixture, example, screenshot, and demo dataset. Each contains only invented contact information. |

## 7. Technical requirements

The stack below is in use or planned by milestone. Dependency versions and review status are recorded in the roadmap and README.

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| TEC-01 | Review every proposed dependency before installation. | Papa Parse 5.7.2 (MIT, npm), SheetJS CE 0.20.3 (Apache-2.0, official SheetJS CDN tarball), and @types/papaparse 5.5.3 (MIT, npm) were reviewed for purpose, licensing, security findings, browser compatibility, and cost before installation. |
| TEC-02 | Build the interface with React, TypeScript, Vite, and Tailwind CSS. | Verify React components use TypeScript and Tailwind styles. Type checking and the Vite production build succeed, and the static build renders all three tools. |
| TEC-03 | Use Papa Parse for CSV and SheetJS Community Edition for spreadsheets. | Papa Parse handles local CSV parsing/export and SheetJS CE handles local XLSX parsing/export. Utility tests cover fictional CSV/XLSX data, mapping, malformed inputs, limits, and formula protections. |
| TEC-04 | Use a reviewed browser-compatible library for ZIP generation. | Verify the archive in CRD-07 is generated locally in the browser using fflate 0.8.4 and can be extracted successfully. |
| TEC-05 | Use Vitest for automated testing. | The documented test command runs the critical processing suite in REL-06 through Vitest and reports zero failures. |
| TEC-06 | Use Git and GitHub for version control. | At release, the GitHub repository contains the versioned source, tests, and documentation corresponding to the released application. |
| TEC-07 | Plan for free static hosting on GitHub Pages. | Verify the production build loads from the intended Pages path, including its scripts and styles, and all tools work without server-side processing or paid hosting. |

## 8. Project constraints

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| CON-01 | Require no paid APIs, hosting, or additional subscriptions. | A cost review identifies zero required fees for development dependencies, hosting, and normal use. No workflow asks the user for a subscription or API key. |
| CON-02 | Keep the architecture modular and dependencies necessary. | Reviewers can trace every direct dependency to a documented need. Core transformation and comparison functions can be tested independently of the React interface. |
| CON-03 | Prepare public portfolio-ready source at release. | The public release repository includes setup, build, test, and usage instructions. A clean checkout passes the documented checks. Review confirms no credentials, secrets, or real contact data are included. |

## 9. Out of scope for version 1.0

These exclusions are release checks. They do not authorize later expansion.

| ID | Exclusion | Acceptance criteria |
| --- | --- | --- |
| OUT-01 | Direct Google Contacts or iCloud synchronization and CRM integrations | No screen or code path connects to these services or synchronizes records. |
| OUT-02 | User accounts and cloud storage | No sign-in, registration, cloud save, or cloud restore feature exists. |
| OUT-03 | Sending email or text messages | No workflow sends messages. Copying a list ends with the clipboard action. |
| OUT-04 | Native mobile applications | The release targets browsers and includes no native mobile application. |
| OUT-05 | AI-powered contact processing | No workflow uses a local or remote AI model to process contacts. |

## 10. Success criteria

Use these checks to assess the complete release. Run them with fictional data and record the observed results.

| ID | Release goal | Acceptance criteria |
| --- | --- | --- |
| REL-01 | All three tools work independently. | Start each tool in a fresh session. Format and copy a list, generate a card, and compare two contact sources and export a new contact without first using another tool. |
| REL-02 | Supported formats work end to end. | Pass every import and export path in the matrix below. Reopen each output and verify record counts and expected field values against the reviewed data. |
| REL-03 | Contact data stays local. | SEC-01 through SEC-04 pass for all three tools, including both input sources in the comparison workflow. |
| REL-04 | Users can review results before export. | In each tool, inspect the final data and cancel or leave before exporting. No download or clipboard write occurs without a user action. |
| REL-05 | Invalid input is recoverable. | FMT-06, UI-05, and SEC-05 pass without an application crash or silent loss of valid records. |
| REL-06 | Automated tests cover critical logic. | Vitest passes valid and edge-case tests for parsing, mapping, normalization, validation, deduplication, match classification, export selection, formula protection, and CSV, XLSX, VCF, and ZIP generation. |
| REL-07 | The application is responsive, public, and free. | Open the public release URL in a signed-out browser on mobile and desktop. Complete REL-01 on both without payment, registration, or installation. |

### Input and output test matrix

| Tool | Inputs to exercise | Outputs to verify |
| --- | --- | --- |
| Email and Data Formatter | Paste, CSV, XLSX | Clipboard with each of three separators, CSV, XLSX |
| Contact Card Generator | Manual entry, CSV, XLSX | Single VCF, combined VCF, ZIP of individual VCF files |
| Contact Book Comparison | Existing VCF paired separately with incoming CSV, XLSX, and VCF | Selected new contacts in VCF, comparison report in CSV |

### Open decisions and technical concerns

Resolve these questions before implementing the affected behavior. The examples above establish minimum checks and leave the following policies open.

- **Input and cleanup (CRD-02 and later tools).** Formatter paste separators, email normalization/validation behavior, mapped fields, duplicate keys, and sort behavior are implemented in v0.4. Define remaining layouts and rules for later tools before implementing them.
- **Matching and reports (CMP-02 through CMP-08).** Which phone regions and extensions are supported? Define when shared, missing, or contradictory identifiers imply an exact or possible match. Decide whether conflicts overlap other categories and whether the report covers all or selected rows. Specify report columns.
- **vCard interoperability (CRD-04, CRD-08, CMP-01, CMP-07).** Choose supported import and export versions, validation method, and target contact applications. Define handling for repeated phone or email fields, unsupported properties, and incomplete names.
- **File safety and fidelity (SEC-05, SEC-06).** The formatter limits files to 10 MiB, 50,000 rows, and 100 columns and neutralizes formula-like export text. Manual verification in the agreed spreadsheet applications, including legitimate international phone values and decompressed workbook behavior, remains pending.
- **Privacy boundaries (SEC-01 through SEC-04, FMT-10).** Explicit user-initiated copying and downloading place data under user control outside the app. Define the user-facing notice and clearing behavior across tools. The app cannot guarantee removal of previously downloaded files or copies retained by the operating system.
- **Usability and compatibility (PRD-02, UI-01 through UI-06, REL-07).** Agree on target browsers, viewport widths, accessibility standard, visual review reference, and usability test participants. Browser clipboard denial has an error message; manual browser verification remains pending.
- **Dependency and release readiness (TEC-01 through TEC-07).** The v0.4 CSV/XLSX dependencies have been reviewed. Future dependencies still require review. Publication and deployment require separate approval under [AGENTS.md](AGENTS.md).
