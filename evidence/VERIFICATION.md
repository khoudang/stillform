# Developer verification record

These are developer checks, not independent QA, a client acceptance decision, or an accessibility certification.

## Environment

Observed 10 December 2026: Windows 11, Node 24.22.3, npm 11.6.0, Playwright 1.65.2, headless Chromium 159.0.8154.6, axe Playwright wrapper 4.14.1. Browser installation was reused from the local Playwright cache. No visible browser windows were opened.

## Commands and observed results

| Command / procedure | Exit | Result |
|---|---:|---|
| `npm ci` | 0 | Locked dependencies installed; audit reported zero vulnerabilities |
| `npm run build` | 0 | Static files copied to `dist/`; 34,765 bytes in working-tree LF form |
| `npm test` | 0 | 8 passed, 0 skipped, 0 failed, 0 flaky; production directory served by test harness |
| `npm audit --omit=dev` | 0 | Zero runtime vulnerabilities reported; there are no runtime dependencies |
| Fresh local Git clone, `npm ci`, `npm run build`, `npm test` after clean-run repair | all 0 | 8 passed in 7.8 seconds, including browser downloads and responsive checks; 36,210 build bytes with this Windows checkout's CRLF conversion |

Build sizes differ only because the Windows clone converts text line endings; neither is compressed or a page-load benchmark. The final private handoff identifies the exact frozen commit and clean-run logs. A clean checkout on the same host reuses its browser cache; this does not prove browser installation on a disconnected/new operating system.

## Functional evidence

- Primary CTA reaches the real on-page workspace.
- Known synthetic sample loaded, edited, rejected for missing invoice number/invalid total/unacknowledged missing terms, reviewed and exported through an actual browser download. JSON read back and asserted. Editing invalidates export; resetting/reloading clears work.
- Required enquiry fields and invalid email produce associated text errors, focus the first invalid control, and announce failure in a live status region. Valid and repeated submissions produce a local text download, read back in tests. No external request occurs in that flow.
- Menu opens by keyboard; Tab reaches its link; Escape closes it and restores the menu button focus. Selecting an anchor closes the menu. Skip link gets visible focus.
- At 320, 375, 768 and 1440 CSS pixels: no document horizontal overflow; anchor destinations exist; title, description, favicon and one H1 exist; reduced-motion disables smooth scroll; zero axe violations for WCAG 2 A/AA and 2.1 AA tags in the tested populated state; no console/page errors or HTTP asset failures in the captured flow.
- Eight actual screenshots: four full pages and four workspace crops. Desktop and narrow full-page renders were visually inspected. No fake metric, client logo or testimonial is present.
- Input: `public/fixtures/invoice.json`. Output: `sample-review-output.json`, saved from the real browser download by the test.

## Red → green and repair history

The first browser contract failed against the placeholder page title before production HTML/JS existed. After the review workspace was implemented, that path passed. Subsequent new interaction tests failed for absent draft controls, unchanged menu state and incorrectly prechecked acknowledgement; those behaviors were then implemented/fixed and the full suite passed.

A genuinely fresh clone exposed a test-harness defect: presentation checks attempted to write `.private/a11y-*.json` before the ignored directory existed. The developer directory had masked it. A single fix creates that directory before writing. A second fresh clone then installed, built and passed all eight tests. Private RED/GREEN logs are retained for the supervisor; internal paths and raw logs are deliberately excluded from this public record.

## Limitations / untested

Only Chromium was exercised. Firefox/WebKit, real Safari/iPhone/Android devices, assistive-technology sessions and a full keyboard walkthrough of every form control were not independently audited. Automated focus/menu checks and axe coverage are not a full WCAG conformance claim. No Lighthouse run, conversion test, live AI, email delivery, API integration, hosting, production security certification or independent reviewer decision is claimed. The page and README disclose these boundaries.
