import type { ReactNode } from "react";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";

type PrivacyIconName = "browser" | "lock" | "clock" | "eye" | "file" | "download" | "server" | "people" | "shield" | "code";

const iconArtwork: Record<PrivacyIconName, ReactNode> = {
  browser: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6m-6 4h6" /></>,
  download: <><path d="M12 3v11m-4-4 4 4 4-4M4 17v4h16v-4" /></>,
  server: <><rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M7 7.5h.01M7 16.5h.01" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1" /></>,
  shield: <><path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></>,
  code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14" /></>,
};

function PrivacyIcon({ name }: { name: PrivacyIconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0">{iconArtwork[name]}</svg>;
}

function PrivacySection({ title, icon, children }: { title: string; icon: PrivacyIconName; children: ReactNode }) {
  return <Card className="grid min-w-0 content-start gap-3 p-5 sm:p-6">
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-alert-info text-accent"><PrivacyIcon name={icon} /></span>
      <h2 className="min-w-0 text-lg font-semibold text-primary">{title}</h2>
    </div>
    <div className="grid min-w-0 gap-3 text-sm leading-relaxed text-secondary">{children}</div>
  </Card>;
}

export function PrivacyPage() {
  return <Container className="grid min-w-0 gap-6 py-8 sm:gap-8 sm:py-12">
    <header className="grid min-w-0 gap-3">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">ContactKit</p>
      <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Privacy &amp; Security</h1>
      <p className="max-w-3xl leading-relaxed text-secondary">A plain-language explanation of how ContactKit handles contact files, what stays in your browser, and what happens when you choose to copy or download results.</p>
    </header>

    <section aria-labelledby="privacy-overview-heading" className="grid min-w-0 gap-4 rounded-2xl border border-accent bg-accent p-5 text-button-foreground shadow-sm sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl border border-button-foreground/30 bg-button-foreground/10"><span className="scale-125"><PrivacyIcon name="shield" /></span></span>
      <div className="grid min-w-0 gap-2">
        <p className="text-sm font-semibold uppercase tracking-wide">Privacy at a glance</p>
        <h2 id="privacy-overview-heading" className="text-2xl font-bold tracking-tight">Your contact work stays in this browser</h2>
        <p className="max-w-3xl leading-relaxed">ContactKit has no account system or backend contact database. The app reads and processes the files and text you choose in the browser. It does not send contact records to ContactKit or sell personal information.</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          <li className="flex min-w-0 items-start gap-2"><PrivacyIcon name="lock" /><span>No app-level analytics, advertising, or tracking cookies.</span></li>
          <li className="flex min-w-0 items-start gap-2"><PrivacyIcon name="clock" /><span>Working data stays in page memory until you clear it or reset the page.</span></li>
        </ul>
      </div>
    </section>

    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <PrivacySection title="Browser-local processing" icon="browser">
        <p>CSV, XLSX, and vCard files are read by the browser. Formatting, validation, mapping, comparison, and vCard generation run in the ContactKit page. The application source has no contact-data network requests.</p>
        <p>This describes the app's behavior. Your browser, device, extensions, and the service that delivers the website are separate parts of the environment.</p>
      </PrivacySection>

      <PrivacySection title="No accounts, storage, or sale" icon="lock">
        <p>ContactKit does not provide accounts or a server database for contacts. It does not use browser storage APIs to save contacts. The app does not transmit contact records to a backend, analytics service, or advertising service, and it does not sell personal information.</p>
        <p>Theme choice and working state are held in page memory. Reloading starts a fresh app session.</p>
      </PrivacySection>

      <PrivacySection title="Temporary data and clearing it" icon="clock">
        <p>Imported and pasted data, comparison results, and working edits remain in the open page's memory while you use the tool. Use the available Clear File or Clear all controls to remove working data from the app, or reload or close the tab to reset its page state.</p>
        <p>Clearing the app does not erase files already downloaded or content already copied to your clipboard. A browser or operating system may also retain memory temporarily after a page is closed.</p>
      </PrivacySection>

      <PrivacySection title="Analytics, tracking, and ads" icon="eye">
        <p>The application contains no analytics or advertising code and does not set tracking cookies. It does not use local or session storage to track visits.</p>
        <p>The website still needs to be delivered over the network when hosted. A hosting provider may process ordinary request metadata such as IP address, request time, browser details, and requested site files. That metadata is distinct from your contact data. Provider logging and retention depend on the provider and hosting configuration.</p>
      </PrivacySection>

      <PrivacySection title="File checks and export protections" icon="file">
        <p>Imports are limited to 10 MiB per file. CSV and XLSX imports are limited to 50,000 rows and 100 columns. VCF imports are limited to 50,000 contacts. The app checks file type and structure and reports malformed records or unsupported fields where it can.</p>
        <p>Export filenames are sanitized for common filesystem restrictions. CSV and XLSX exports prefix formula-like values with an apostrophe so spreadsheet programs treat them as text. These measures reduce common file-handling risks, but do not make arbitrary files or exported content universally safe.</p>
      </PrivacySection>

      <PrivacySection title="Downloads and clipboard" icon="download">
        <p>ContactKit creates a download only after you activate an export control. It creates a clipboard copy only after you choose a copy action and the browser grants clipboard access.</p>
        <p>Downloaded files and copied text leave the app's working state. You choose where to save, share, or paste them, and they may remain available on your device or in another application.</p>
      </PrivacySection>

      <PrivacySection title="Your responsibility" icon="people">
        <p>Import contact information only when you have the right to use it for your purpose. Review records before exporting, and protect downloaded files and clipboard content as you would other contact information.</p>
        <p>Validation checks common email and phone syntax. It cannot confirm that a person or address is real, current, reachable, or accurate.</p>
      </PrivacySection>

      <PrivacySection title="Security limits and responsible use" icon="shield">
        <p>Browser-local processing avoids sending contact files to an app backend, but it is not a security guarantee. Contact data is not encrypted by ContactKit while it is in page memory. Other software or people with access to your browser session or device may be able to access it.</p>
        <p>Use an up-to-date browser, be careful on shared devices, and review exports before sharing them. ContactKit does not claim a security certification or guarantee protection from compromised devices, browsers, or extensions.</p>
      </PrivacySection>

      <PrivacySection title="Source-code transparency" icon="code">
        <p>The ContactKit source is prepared for public release under the MIT License. The intended website is <a className="font-semibold text-accent underline" href="https://isabellekate.github.io/contactkit/">isabellekate.github.io/contactkit</a>; production deployment and verification are pending. Source visibility helps review how a version works, but does not itself guarantee that every deployment matches that source.</p>
      </PrivacySection>
    </div>

    <p className="text-sm text-secondary">Last updated December 29, 2026. ContactKit 1.0.0 deployment verification is pending.</p>
  </Container>;
}
