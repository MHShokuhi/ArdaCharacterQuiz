# Contributing

ArdaCharacterQuiz is static and source-cited. Contributions welcome, especially canon corrections and Farsi-name fixes.

## Ground rules

- **No fan fiction.** Canon is primary Tolkien or Tolkien scholarship. Reject film/TV-only canon.
- **No slop prose.** No emdashes; no intensifiers; no banned AI words; no fabricated attributions.
- **Keep matching pure.** `src/core/*` has no DOM/I/O. Add tests.

## Changing data

- Add/adjust a character in `src/data/characters.json`. Required fields per `src/core/types.ts`. `vector` length = `AXIS_COUNT`, integers in `[-2,2]`. `houseColors` two `#RRGGBB`. `shadowTwin` slug if curated.
- Add an axis in `src/data/axes.json` (then `vector` lengths change! update all characters; `AXIS_COUNT` updates automatically; add questions; add i18n `axisLabels`).
- Run `npm run validate:data`.

## Workflow

```bash
npm ci
git checkout -b feat/...
# edit
npm run check
git commit -m "..."
```

CI runs typecheck, dataset validation, tests, build, lint, format. PRs need green CI.

## Verifying a correction

State the primary source (book, chapter, page if known) or reputable scholarship. If you flip a numeric cell, explain the canonical reading. If Tolkien's sources conflict, record it (see `docs/DATA.md`).

## Farsi

Farsi strings + names; RTL; Vazirmatn. Correct a Farsi name with an Arda.ir reference. The only acceptable translations are from Rowzaneh Publication and the newer books have priority over older ones. Provide accurate human readable Farsi for sentences, no AI slop.

## Code of Conduct

`CODE_OF_CONDUCT.md`.
