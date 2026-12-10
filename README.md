# Stillform — Invoice Review Landing & Local Workspace

An original, responsive SaaS landing-page portfolio project. The live product preview is a functioning **browser-only synthetic invoice review**, not an illustration of a deployed SaaS. It is independent work, not commissioned client work.

![Desktop landing page](evidence/screenshots/landing-1440.png)

## Run locally

Requires Node.js 22 or newer and npm. Development and preview servers bind only to loopback.

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:4174**. Stop with Ctrl+C. If the port is occupied, stop the owning preview process; do not terminate unrelated applications.

```sh
npm run build
npm run preview
```

The build copies only `public/` into `dist/`. There is no bundler, runtime package, external font, CDN, paid service or environment variable. The development server is a local preview utility, not an internet-facing production server. On static hosting, supply equivalent CSP/security headers and serve the contents of `dist/` either at the domain root or under a project directory such as `/stillform/`. The exact same build supports both: entry assets are document-relative, the sample module is module-relative, and navigation stays on local fragments. Keep the directory URL's trailing slash (or use `/stillform/index.html`); a static host should redirect `/stillform` to `/stillform/`. Do not rewrite missing asset requests to the HTML page. Publishing and actual hosted verification are separate deployment-owner steps; a local passing test does not establish the hosted URL works.

## Try the complete workflow

1. Follow **Try the workspace**. Click **Load synthetic sample**.
2. Compare the fixed invoice against the editable supplier, invoice number and USD total.
3. Acknowledge that payment terms are missing, then **Mark reviewed**.
4. **Export review JSON** downloads your current fields. Editing afterward invalidates that review; review again before exporting.
5. **Reset workspace** clears the working fields. A refresh also discards the review; there is no persistent storage.
6. At the bottom, enter an enquiry. **Download enquiry draft** validates the fields and downloads a text file. **Nothing is sent.** Share the draft yourself; no destination or recipient is configured.

Input: [`public/fixtures/invoice.json`](public/fixtures/invoice.json). Actual browser-downloaded output captured by the test: [`evidence/sample-review-output.json`](evidence/sample-review-output.json). The rendered source and small sample module use the same documented fixed values; they are not an extraction engine. `synthetic: true` remains present even if you edit the fields. Missing terms remain `null`; acknowledgement does not fabricate terms or authorize a payment.

## Architecture & design

- `public/index.html`: semantic page, original wordmark/favicon, native FAQ, labelled review/contact forms.
- `public/styles.css`: shared tokens, forest/neutral palette, deliberate Arial/Helvetica fallback typography, responsive grids at 620/900px, visible focus, reduced-motion override. No proprietary fonts or copied branded assets.
- `public/app.js`: local validation, menu/Escape behavior, ephemeral review state and Blob downloads. All user-provided text stays in fields or download files, never injected as HTML.
- `public/sample.js`: explicitly fixed synthetic values, not model output.
- `scripts/`: Node built-in static preview/build utilities; restrictive preview CSP blocks network connections and form delivery.
- `tests/`: Playwright functional, error, download/readback, responsive, runtime and axe checks on the **built production directory**.

The composition uses a restrained product-led hero, an actual review workspace, an ordered workflow, privacy statement, FAQ and honest enquiry tool. There are no invented customers, testimonials, operational metrics, conversion claims or checkout plans. Stillform and the synthetic supplier are illustrative names: no affiliation, exclusivity or trademark clearance is claimed.

### Integration boundary

This version is intentionally self-contained. It **does not connect** to the separate extraction-api project or send documents anywhere. There is no hosted integration to open and no configurable remote endpoint. The on-page demo is the complete CTA destination. A future explicit loopback integration would require API/CORS/schema/version handling and unavailable/error states; it is not represented as implemented here.

## Verification

```sh
npm ci
npx playwright install chromium
npm test
```

Browser installation can be omitted when the matching Playwright cache is already installed. Package versions and transitive dependencies are locked. Tests automatically build, serve on loopback, then stop the owned server. Do not run a second preview on port 4174 during tests.

`npm test` runs ten developer-owned Chromium tests: synthetic review/reset/download, required fields/email and repeated draft downloads, keyboard menu/Escape/anchor closure, explicit missing-field acknowledgement and stale-export prevention, plus production runtime/axe/screenshots at 320, 375, 768 and 1440 CSS pixels. Screenshots are real headless browser renders, not design mockups. Tests assert no console/page errors or failing asset responses in the capture flow. Contact tests also assert no external requests. Two additional production-prefix checks mount the real, unmodified build exclusively at `/stillform/` on a disposable server, rejecting requests outside that prefix. At mobile/desktop widths they check actual CSS/module/sample asset responses, favicon and JSON-fixture availability, styled rendering, fragment navigation, sample fields, review and enquiry download contents, stale-export invalidation, refresh and direct `index.html` entry. Prefix screenshots and raw execution evidence are private developer artifacts; the previously reviewed public screenshots are preserved.

Run only the path regression with `npm test -- tests/deployment-prefix.spec.js`. This exercises local deployment semantics, not the current public Pages site. No separate deployment-only UI or generated substitute demo is used.

`evidence/VERIFICATION.md` records actual execution, limitations and evidence. Automated checks are not an accessibility certification; independent QA and client review remain separate. No Lighthouse score is claimed.

## Tradeoffs & limits

- Browser-only manual demo: no AI, real invoice upload, PDF parsing, account, storage, accounting integration or financial advice. No server-side contact delivery.
- User-controlled downloads may be retained by the browser/OS. Browser autofill may retain enquiry fields according to the user's settings; the application does not save them.
- JavaScript is required for review and draft tools. Main copy, links and FAQ are plain HTML; no offline service worker is included.
- Tested on Windows 11 with headless Chromium emulation, not physical phones. Firefox, WebKit, Safari and screen-reader interaction were not exercised.
- Local build is deliberately unminified and small; no framework or animation stack is needed. Actual byte count is in the verification record, not a performance/SEO score.
- The local server has no authentication or TLS and must not handle confidential production data or be exposed publicly.

## License

Original source, original SVG and synthetic fixtures are MIT licensed; see `LICENSE`. Dependency licenses remain their respective owners'. Developer-generated screenshots are covered by the same project license; the license does not imply rights in third-party brand names, external services or fonts installed on a user's computer.
