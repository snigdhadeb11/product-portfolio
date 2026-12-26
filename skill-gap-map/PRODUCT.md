# Skill Gap Map • Product brief

## Decision to support

A candidate looking at a specific opening needs to decide which experience to describe more clearly and which requirement to practise first. A keyword absent from a résumé can mean either.

## First release

- Compare two pasted texts, or import a résumé up to 10 MB as TXT, DOCX or a text PDF up to 50 pages. Keep both inputs editable.
- Count distinct recognized requirements once. Treat explicitly preferred wording separately and let users revise the default core classification.
- Show the source lines behind matches. Allow users to add omitted terms, discard irrelevant ones and flag misleading matches.
- Keep self-reported knowledge separate from written evidence. Prioritize core gaps in the practice list. Save a text report without document excerpts.
- Support a first run with fictional data. Require no account or external inference service.

## Acceptance criteria

The example shows five of nine skills mentioned and two preferred gaps. Claiming Docker moves it to the résumé edits list without raising coverage. Editing the example to explicitly mention Docker raises coverage to six of nine. Removing all skills leads to a manual entry prompt. Unreadable imports allow paste recovery.

## Trade-offs and risks

The built-in vocabulary favors technology and business roles. Exact aliases miss paraphrases and ambiguous terms can inflate coverage. Mixed requirements in one sentence can share a priority. The result cannot decide whether to apply. Excluded scope includes ranking applicants, OCR, experience scoring, automatic résumé rewriting and account history.

## Next decision

Use the pilot to decide whether to invest in better extraction, richer skill suggestions or clearer explanations before adding more features.
