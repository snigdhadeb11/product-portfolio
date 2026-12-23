# Snigdha Deb · Product portfolio

[Portfolio](https://snigdhadeb11.github.io/product-portfolio/) · [Case study](https://snigdhadeb11.github.io/product-portfolio/#case) · [Demo](https://snigdhadeb11.github.io/product-portfolio/smart-recall/)

## Smart Recall

A browser-based tool for checking which plan a group agreed on. Try “What’s the final deadline?” and compare the original Friday deadline with the approved extension. The project explores whether seeing nearby messages helps people distinguish proposals from confirmed plans.

- Search fictional conversations or import a WhatsApp text export without media.
- Inspect messages around a result, bookmark evidence and clear the session.
- Search uses keyword matching and wording rules. Verify the source messages before relying on a label. No live WhatsApp connection or LLM is involved.

## Local development

Run `python3 -m http.server 8000` in this directory and open http://localhost:8000/. No dependencies, credentials or build step are required. The portfolio is in index.html. The demo is in smart-recall/.

## Quick check

Choose Import chat, Try example and Load chat. Search for “design review”. The revised location (Room 8) should appear above Room 5. Save it and check Saved messages. Clear the session and confirm the import and bookmark disappear.

## Privacy and evaluation

The application processes chat content in browser memory. Only import conversations you have permission to use. Never commit personal exports. The case study describes a proposed usability test. No user study results are claimed.

Built with AI-assisted development. Independent project, unaffiliated with WhatsApp or Meta.
