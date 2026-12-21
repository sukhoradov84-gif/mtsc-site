# MTSK corporate website V3 — visual, cookie and PD updates

Date: 21.12.2026. **Draft / test candidate only. Do not merge to main or deploy** without the owner's visual approval and legal acceptance.

## Base and scope
- Base commit of approved A+B+C layout: `cb2b27094809256ca892118e3281fd5390563c74`.
- Changes to `index.html`, `styles.css`, `app.js`, `cookies.html` and a new local hero asset `assets/mtsc-brandbook-engineer.webp`.
- The 5 licensed/certification PDFs remain untouched; all existing anchors, PDF modal and navigation handlers retained.
- Existing approved policy at `policy.html` is **unchanged**. A revised DOCX is prepared separately for management approval.
- No third-party Google scripts, analytics or Yandex trackers added.

## Design
- Right-hand image is cropped from the **company-supplied 2026 MTSK brandbook**; no headline or 'БРЕНДБУК' lettering is baked into the image; live hero text remains HTML.
- Image is self-hosted to avoid image requests to Google or a photo stock CDN.
- A+B+C design preserved: A/hero, B/three user tasks, C/three verification documents.
- Image caption accurately identifies the brandbook illustration, not company staff photography.

## Cookie notice
- Displayed for users with no acknowledgement for the new `mtsc_cookie_notice_ack_v2` key, including users who previously dismissed v1.
- Uses `localStorage` only to remember notice acknowledgement; no false consent for optional cookies.
- Links to the approved policy and the exact cookie/technical-data explainer.
- After dismissal, footer link allows reopening the notice at any time.

## Roskomnadzor
- Registry no. **78-26-222674** and registration date **17.12.2026** added **inside the requisites block** with a link to the public registry lookup. Values based on the owner's registry screenshot.

## QA
- `node --check app.js`: PASS.
- Local HTML+CSS+JS in Chromium `set_content` (environment blocks local-file and localhost navigation), 8 widths **320,375,390,430,768,1024,1440,1920**: 8/8 PASS, 0 horizontal overflow, 0 JS errors.
- Local brandbook-derived image loads: 1160×1002 expected natural resolution at all widths.
- Mobile menu open/Escape, PDF modal open/Escape, fresh cookie notice, acknowledgement, persistence and reopen: PASS.
- 3 service task cards, 3 credential links, 5 PDF cards, RKN requisites entry and live policy links present.
- **Not tested:** real HTTP loading of PDF files on a staging URL, actual Yandex Browser/Android and compliance of hosting operations.
- **Important:** site is hosted on GitHub Pages; its official docs say visitor IPs are logged. Separate legal verification of storage, hosting suitability and cross-border transfer remains required.

## Legal hold
`policy.html` is still the approved 15.12.2026 text. The new draft and legal audit are separate Word artifacts. Do not replace the approved policy until the company verifies actual processes and approves a new decision. The public website should not be claimed to meet all 152-FZ requirements until the infrastructure and legal review are complete.