# Let's Talk Spanish — Hablemos — Learn Spanish, step by step

Phase 1 of the Spanish app for English speakers, built on the Parlem v1.17
template. **Name confirmed by Samuel on 31 December 2026: “Let's Talk
Spanish — Hablemos”, subtitle “Learn Spanish, step by step”.** Proposed
repository: `hablemos-es` (not yet created); nothing has been uploaded.

## What is playable now

- A1 levels **1-33** from the 100-topic spine, 25 sentences per level with
  formula **8 frame + 8 controlled gaps + 5 contrast + 4 review**.
- **22 worlds** rotating 8 per level, including **Direcciones y horas**
  survival in A1 levels 3-33 (direction, time, rotating extra) and
  **Emociones y relaciones**.
- Spanish target content with English support: gloss always visible in A1,
  tap-to-show in A2 preview, hidden by default in B1 preview.
- Mini-game with 5 phases: See, Cover, Build, Listen, Order. Exact emoji
  solution in sentence order, A1 ceiling of 5 emojis.
- A1 grammar generated in simulation: ser/estar/hay, gender and agreement,
  gustar from level 8, negation, porque/pero, ir a + infinitive, modals.
- **50 readings in spine order** (A1 17, A2 17, B1 16; one per two levels)
  with 3 comprehension questions each, key vocabulary and an EN→ES contrast
  note; size grows by block (A1 ~142, A2 ~164, B1 ~196 words). A1 sentence
  content is playable now; A2/B1 readings are linked to their levels while
  their sentence content is pending.
- **241 tips in spine order** (A1 71, A2 100, B1 70; study order first)
  for English speakers (including biblioteca ≠ librería),
  full emoji structure from Parlem translated: **36 categories / 685
  entries**, **726 library words** with article, gender, plural and English
  gloss, **65 shop packs** and a **1,365-word emoji dictionary** aligned
  with the library, plus shop/avatar cosmetics and missions. Library words
  unlock by buying shop packs with coins, as in Parlem; the People basics
  starter pack is free and open from the start, locked words show as a dark
  silhouette with 🔒 and ???, and search/word-of-the-day only use unlocked
  words. Free testing currently shows everything and makes pack buys free.
- Voice: es-ES text-to-speech at initial rate **0.90**, to be levelled by ear.
  “Say it” speech recognition in es-ES where the browser supports it, with
  alternatives and tolerances for English speakers (accents in A1, b/v,
  silent h, ll/y, c/z/s). Audio is processed by the browser/device and is
  not stored.
- Spaced repetition: failures return at +1, +3 and +7 levels and govern up
  to two review slots. Local metrics with JSON/CSV export and deletion.
- Coherence pass v0.3: verb-object-place-motive compatibility checks,
  natural English glosses, dropped subjects, place/time-first openings and
  an EN→ES contrast note on every generated sentence. From the lenguaje_pro
  reading design: explicit typical-error field on all 241 tips and 50
  reading notes, future-grammar "next time" linked to the spine on every
  reading, and feedback tone by metrics (same error 3 times = strict direct
  explanation, streak = celebration, hesitation over 4s = explanation).
- Free testing is **on** (`TESTEO_LIBRE=true`, energy ∞) for phase 1 testing.

## Reversible decisions applied

- **Vosotros:** fixed-phrase recognition in A1; guided production planned
  for A2. This can be changed without changing the engine.
- **Subjunctive:** stays where the spine puts it, levels **75-84**; it was
  not moved earlier without Samuel's approval.
- **Name:** “Let's Talk Spanish — Hablemos” confirmed by Samuel;
  proposed repository `hablemos-es`, not yet created.

## What is not finished

- Levels **34-100** are present as the 100-topic spine structure. A2/B1
  sentence content is **pending** (readings and tips already generated in spine order); opening those levels
  in free testing shows an honest pending notice with A1 review sentences,
  so the app does not break, but that is not A2/B1 content.
- Production correction is rule-based for common EN→ES errors, not free
  conversation correction.
- Speech recognition depends on the device/browser offering es-ES.
- Voice rate 0.90 still needs Samuel's ear levelling on a real phone.
- No accounts, backend, external analytics or neural voice.

## Run and audit

Serve this folder over HTTP (PWA/data fetch does not work reliably from
`file://`), for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

```bash
node tests/hablemos-auditoria.test.js
node tools/auditoria-idioma.js --root .
```

Phase 1 audit: 33 A1 levels, 825 simulated sentences, 25 unique per level,
English gloss on every A1 sentence, emoji ceiling 5, survival exact,
categories 36/685, library 726, shop 65 packs, dictionary aligned,
tests green. Note: in Parlem the library holds 726 entries and the
categories file 685; both totals are kept here. See test output for distinct-sentence and grammar counts.
