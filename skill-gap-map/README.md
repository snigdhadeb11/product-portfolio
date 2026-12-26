# Skill Gap Map

[Live app](https://snigdhadeb11.github.io/product-portfolio/skill-gap-map/) · [Interactive case study](https://snigdhadeb11.github.io/product-portfolio/skill-gap-map.html) · [Product brief](PRODUCT.md) · [Pilot](RESEARCH.md) · [Verification](QA.md)

Choose **Try an example**, then **Map my skills**. Open Docker, review the job sentence and choose **I know this**. The next steps change while coverage stays at 5/9. Edit the résumé with a true example to change coverage.

Run locally with `python3 -m http.server 8000` from the repository root and visit /skill-gap-map/. Run `node skill-gap-map/test.cjs` from the root. GitHub Pages serves the files directly.

The matching rules and aliases are in skills.js. app.js handles DOM rendering, file extraction and plain text report downloads. The bundled PDF.js 5.7.284 modules use the Apache 2.0 license in LICENSE-pdfjs. DOCX reading uses native ZIP decompression and XML parsing in modern browsers. A document can lose layout, headings or spaces. Check text before comparing.

No application storage or document upload. Ordinary hosting requests may be logged. Downloaded reports persist on your device and contain skill names and actions. Refresh clears the app state. This prototype cannot verify competence, experience duration, eligibility or hiring likelihood.
