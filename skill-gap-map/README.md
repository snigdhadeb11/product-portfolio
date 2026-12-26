# Skill Gap Map

[Live app](https://snigdhadeb11.github.io/product-portfolio/skill-gap-map/) · [Interactive case study](https://snigdhadeb11.github.io/product-portfolio/skill-gap-map.html) · [Product brief](PRODUCT.md) · [Pilot](RESEARCH.md) · [Verification](QA.md)

Choose **Try an example**, then **Map my skills**. Open Docker, review the job sentence and choose **I know this**. The next steps change while coverage stays at 5/9. Edit the résumé with a true example to change coverage.

Run locally with `python3 -m http.server 8000` from the repository root and visit /skill-gap-map/. Run `node skill-gap-map/test.cjs` from the root. GitHub Pages serves the files directly.

The matching rules and aliases are in skills.js. app.js handles DOM rendering, file extraction and plain text report downloads. The bundled PDF.js 5.7.284 modules use the Apache 2.0 license in LICENSE-pdfjs. DOCX reading uses native ZIP decompression and XML parsing in modern browsers. A document can lose layout, headings or spaces. Check text before comparing.

No document upload. Save role optionally stores the title, skill list, coverage and checklist in local storage on this browser. Delete individual roles from Saved roles. Ordinary hosting requests may be logged. Downloaded reports persist on your device and contain skill names and actions. Refresh clears document text and unsaved changes. This prototype cannot verify competence, experience duration, eligibility or hiring likelihood.

## Follow up after a comparison

Save a role, then choose Compare another job to reuse the résumé. Open Saved roles to see repeated gaps, review tasks or check a new résumé against the same requirements. Update saved role to retain progress. Use I know this and Write bullet to draft a truthful line, copy it or append it to the working text. Edit your original file separately. Local records are visible to others using the same browser profile and can disappear if site data is cleared.
