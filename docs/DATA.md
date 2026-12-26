# Data methodology

## What a score means

Each matchable character is a point in `[-2, 2]^12`. The score on each axis is an **editorial reading of canon**, not a measurement of the character, not a fact Tolkien stated, and not derived from any fan source. `2` = strong positive pole, `1` = mild, `0` = neutral or mixed, `-1` = mild negative, `-2` = strong negative. Integer. Consistency across characters matters more than any single cell.

The matching math is exact; the input data is interpretive. A personality quiz result is for fun and reflection, not scholarship. Correct any cell with a source via `CONTRIBUTING.md`.

## Axes

Twelve bipolar axes. The user's pole labels match `src/data/axes.json`. User answers use the same `[-2, 2]` scale per question; per-axis answers are averaged (weighted); unanswered axes are neutral `0` and down-weighted.

1. **Ambition vs. Contentment.** Drive to create greatness / rule / possess the rare vs. sufficiency in a simple life. Anchored to e.g. Fëanor (max ambition) vs. Samwise, Radagast, the hobbits.
2. **Oath-bound Fidelity vs. Adaptability.** Keeping a vow to the letter at any cost, rigid duty, vs. bending to circumstance. Anchored to the Oath of Fëanor and its seven sons, Finrod, Beleg, Beren vs. Saruman's rewriting, Erendis, Mim.
3. **Craft / Creation vs. Preservation.** Making new things, reshaping vs. guarding and restoring. Anchored to Fëanor, Aulë-like craftsmen (Celebrimbor, the Dwarves, Aldarion) vs. Fangorn/Treebeard, the Noldor "preserve," Faramir.
4. **Solitude vs. Fellowship.** Self-reliance, secrecy, working alone vs. shared burden, community. Anchored to Gollum, Denethor, Fëanor vs. the Fellowship, Sam, Finrod, Beleg.
5. **Hope (Estel) vs. Doom / Fatalism.** Believing deliverance is possible vs. accepting known tragic fate. _Estel_ is Sindarin for hope; Aragorn's name before Strider. Anchored to Frodo, Aragorn, Gandalf, Eärendil vs. Húrin, Nienor, Túrin, the fallen Noldor.
6. **Lore / Curiosity vs. Action.** Seeking knowledge, memory, song vs. preferring direct action. Anchored to Finrod, Elrond, Curufin, Galadriel, Silmariën vs. Beleg, Amrod/Amras, the huntsmen, Boromir, Gimli.
7. **Mercy vs. Vengeance.** Forgiveness and restraint vs. retribution, blood-feud. Anchored to Faramir, Gandalf, Aragorn, Lúthien, Eärendil vs. Fëanor's Oath, the Fëanorians, Túrin, Sauron, Glaurung, the Witch-king.
8. **Loyalty vs. Independence.** Faithfulness to kin, lord, friend, kingdom vs. self-direction. Anchored to Beleg, Samwise, Finrod, Fingolfin, the Edain, Rohan vs. Maeglin, Erendis, Ar-Pharazôn, Mim, Gollum.
9. **Courage vs. Prudence.** Boldness, daring the impossible vs. caution, planning, refusing reckless risk. Anchored to Fingolfin, Tuor, Túrin, Éowyn, Sam, the hobbits vs. Fëanor's recklessness-as-courage distinction, Denethor, Saruman, the prudent Teleri.
10. **Humility vs. Pride.** Serving without needing to be first, accepting help, knowing limits vs. self-regard, refusal to bow. Anchored to Sam, hobbits, Merry, Pippin, Gandalf, Faramir vs. Fëanor, Morgoth, Sauron, Ar-Pharazôn, Saruman, Thorin.

11. **Guile vs. Candour.** Reaching an end by concealment, disguise, indirection and chosen words vs. saying what you mean and acting in the open. The axis measures method, not morality: Beren and Lúthien use disguise in Angband (Sil, Of Beren and Lúthien) and Gollum ambushes, while Fingolfin challenges Morgoth at his gate (Sil, Of the Ruin of Beleriand). Anchored to Curufin "the Crafty", Maeglin, Sauron as Annatar, Gríma, Thuringwethil, Bilbo as burglar vs. Fingolfin, Éomer, Boromir, Samwise, Beleg, Manwë.
12. **Nature vs. Stone and Forge.** Love of living, growing and elemental things (forest, field, sea, beasts) vs. love of what is mined, built and forged (halls, cities, metal, fire). It follows the quarrel in "Of Aulë and Yavanna": Yavanna fears that Aulë's Dwarves will "delve in the earth" and not heed what grows, and the Ents answer that fear (Sil, Of Aulë and Yavanna; LotR III.4). It differs from axis 3, which is about making vs. keeping, not about where the love lies: Celebrimbor makes in stone and metal, Treebeard keeps the trees. Anchored to Yavanna, Oromë, Radagast, Treebeard, Beorn, Legolas, Éowyn, Samwise vs. Aulë, Durin, Thorin, Celebrimbor, Saruman, Sauron.

**Thin-evidence rule.** When the text says nothing distinct about a character on an axis, the cell is `0`. When it says something general about a people but little about the individual (the Dwarves of Thorin's company besides Thorin, Balin and Dwalin), the cell is one step toward `0` from the people's baseline. Per-cell reasons and book references for axes 11 and 12 are in `docs/CHARACTER-RESEARCH.md`. Several anchors were checked against Tolkien Gateway and the Encyclopedia of Arda while building them (Yavanna, the Ents, Curufin's epithet, Aldarion and Erendis, Maeglin); the rest follow the primary texts cited in that file and are open to correction.

The user's examples in the brief (Fëanor max craft + oath + low mercy; Finrod high lore + fellowship + hope; Beleg high loyalty + action + low ambition; Faramir vs. First-Age Finrod; shadow/flawed twin Túrin or Maedhros) are consistent with these assignments.

## Matching

See `src/core/matching.ts`. Per-axis averaging, then ranking. **Default metric: hybrid**: `(0.8 * (pearson+1)/2 + 0.2 * (1 - euclidean(user*1.5 clamped, char)/maxDist) + 0.25 * extremity) / 1.25`, per-coordinate weighted; per-coordinate scaling feeds weighted Pearson, not scaled-then-plain-Pearson. Pearson correlation is normalised to `0..1`, and Euclidean similarity (against a 1.5x de-attenuated user vector, compensating Likert-averaging shrinkage) supplies magnitude. The extremity prior (`||char|| / (sqrt(dims)*4)`) offsets the systematic penalty on extreme archetypes scored with many +-2 traits; without it, characters such as Aragorn, Sauron, Frodo, and Samwise win well under 0.1% of synthetic profiles while flat low-norm characters absorb their basins. `cosine`, `euclidean`, `pearson`, `centered-cosine`, and `hybrid` are available via `metric`.

**Bounded familiarity tie-break.** `rankCharacters()` ranks by normalized personality similarity only; fame never inflates a match score. The primary is the highest-fame character whose similarity is within `FAMILIARITY_MATCH_MARGIN = 0.02` of the top match in the selected pool. Within that margin, familiarity selects the winner; similarity, then slug, resolves equal-fame ties. This is deterministic and caps any familiarity-driven loss at two percentage points, except for the all-neutral everyman pool described below. A close, familiar character may replace the top match, but a less-fitting famous character outside the margin cannot. Identical answers always reproduce the same primary.

**Fame tiers.** `fame` is editorial recognition `0..1`, not canon. Current counts: 1.00 film-trilogy household names (23), 0.95 film-visible supporting cast (16), 0.90 Rings of Power principals (11), 0.85 notable book characters (3), 0.84 LOTR book-only (3), 0.80 Silmarillion major (15), 0.75 supporting figures (3), 0.70 Silmarillion secondary (26), 0.55 minor legendarium (28), and 0.40 deep lore (16), with intermediate tiers 0.65 (3), 0.60 (3) and 0.50 (5). The two non-matchable entries have no fame. Fame only selects among sufficiently close matches and chooses the display-only iconic companion; it is not part of similarity scoring.

**Fairness.** Unanswered axes (app requires all; shared links may have gaps) are neutral `0` and down-weighted to `0.35`. `matchable: false` characters are never returned. A 20,000-run test uses uniform random answers as a stress test, not a model of real users: max share below 4%, top 20 below 40%, and entropy above 6.5 bits. It also checks the 0.02 maximum similarity loss and that more than 90% of characters win when answers exactly reproduce their own profile. A zero-share character in the synthetic simulation is not proof it is unreachable by real users. No two matchable characters share an identical vector (enforced by `tests/dataset.test.ts`), so no character is structurally excluded by the slug tie-break. See `tests/fairness.test.ts` and `docs/FAIRNESS.md`. Shadow/flawed twin uses `hybrid`. `metric:'centered-cosine'` is a separate plain centered-cosine metric.

**Primary + secondary.** The primary uses the bounded familiarity tie-break across all 155 matchable characters; characters who appeared in the First Age (`appearedInFirstAge`, regardless of primary era) compete on the same terms, with no separate First Age section. For an all-neutral profile, selection is restricted to the curated everyman pool; that pool can sit more than 0.02 below the top of the full ranking, which is why the all-neutral result is exempt from the familiarity cap. Shadow/flawed twin = curated `shadowTwin` if present and matchable, else argmax over `0.45*sim(user) + 0.35*sim(primary) + 0.20*inversionBonus + flawedBonus`, where `inversionBonus` counts sharply inverted axes. A candidate with at least one sharply inverted axis is preferred when any exists; identical-vector duplicate twins are excluded.

## Sources and reputability

Only primary Tolkien + Tolkien scholarship + reputable reference indexes. No fan fiction, no film/TV canon as primary, no "fandom" wikis. No per-character quotes or citation lists are tracked in the dataset; each character has an `ardaUrl` link to its Arda.ir entry, or to the encyclopedia page when Arda.ir has no dedicated entry. **Verify against the primary book.**

There is deliberately no separate sources document: `docs/SOURCES.md` does not exist, and no per-character source lists are stored in the dataset, with one exception: `docs/CHARACTER-RESEARCH.md` records anchor evidence with text references for all twelve axes, including every nonzero score on axes 11 and 12. The source policy (which texts and reference indexes count as reputable, and what is excluded) lives in this section of `docs/DATA.md` only.

**Titles.** `title.en` contains only the "Titles" value from the character's Tolkien Gateway page (multi-value `<br>`-lists joined with `; `; empty string when Tolkien Gateway lists no Titles). `title.fa` is a faithful Farsi translation of that value only.

## Farsi names

Farsi renderings follow **Arda.ir** + **Rowzaneh Publication** Farsi translations + `emla.virastaran.net` spelling reference.

## Canon contradictions (recorded, not smoothed)

Tolkien's own sources disagree. We pick the published-_Silmarillion_/_LotR_ form for matching and note the conflict; scholarship is cited.

- **Glorfindel.** Published _Silmarillion_: dies F.A.510 at Gondolin; his parentage is not stated there (Maeglin, not Glorfindel, is the son of Aredhel). _The Fall of Gondolin_ drafts vary. _The Lord of the Rings_: Glorfindel at Rivendell in T.A. Tolkien Gateway records resolution: died then **re-embodied**, returned in the Second Age; "kinship with Turgon"; the "Witch-king will not fall by the hand of man" prophecy. Single entry.
- **Silmariën.** _Unfinished Tales_ "The Line of Elros": eldest child of **Tar-Elendil**, marries Elatan, mother of **Valandil**; given the Ring of Barahir; her heirs lead the Faithful to found Arnor and Gondor. Not Tar-Minyatur (that is her grandfather).
- **Mim / Mîm.** _The Children of Húrin_: Mîm, chieftain of the Petty-dwarves of Amon Rûdh, father of Khîm and Ibun, who betrayed Túrin to the Orcs; he later claimed the treasure of Nargothrond after Glaurung left and was slain by Húrin. He was never king of Nargothrond, and is not the son of Mîm. One entry.
- **Finduilas.** First Age Finduilas, daughter of Orodreth. She is Gil-galad's sister only in Tolkien's later notes making Gil-galad the son of Orodreth; in the published _Silmarillion_ Gil-galad is the son of Fingon, so the sibling claim is a version conflict, not a fact. Gondor Finduilas, daughter of Adrahil, wife of Denethor II. Two entries.
- **Túrin.** Túrin Turambar (First Age, son of Húrin). Not Turin I / Turin II, later stewards of Gondor (Arda.ir `turin-i`, `turin-ii`). One Túrin entry.
- **Boromir.** Boromir son of Denethor II (Gondor, _LotR_). Not Boromir son of Bëor (First Age Edain). One entry.
- **Tom Bombadil / Wandering Tam.** Published _LotR_ uses Tom Bombadil; "Wandering Tam" is an early draft name. One entry.
- **Morgoth / Melkor.** Melkor original name; Morgoth "Black Enemy" named by Fëanor. One entry.

## What was checked

This dataset was assembled with primary texts + scholarship. Farsi names cross-checked against Encyclopedia of Arda.ir (https://arda.ir/encyclopediaofarda/) in-session. Every numeric cell is editorial. **No fact is guaranteed exhaustive.** `scripts/validate-data.ts` + `tests/dataset.test.ts` enforce schema and vector integrity in CI.
