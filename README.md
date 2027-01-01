# Let's Talk Spanish — Hablemos — Learn Spanish, step by step

Spanish app for English speakers, built on the Parlem v1.17 template.
**A1, A2 and B1 are playable: 100 levels, 2,500 generated sentences.** **Name confirmed by Samuel on 31 December 2026: “Let's Talk
Spanish — Hablemos”, subtitle “Learn Spanish, step by step”.** Repository: `samuelsuazo41-afk/Let-s-Talk-Es`.

## What is playable now

- Levels **1-100** (A1 1-33, A2 34-66, B1 67-100) from the 100-topic spine,
  25 sentences per level (2,500 generated, 2,423 distinct in simulation) with
  formula **8 frame + 8 controlled gaps + 5 contrast + 4 review**.
- **22 worlds** rotating 8 per level, including **Direcciones y horas**
  survival in A1 levels 3-33 (direction, time, rotating extra), A2 review in
  36/42/48/54/60/66, and
  **Emociones y relaciones**.
- Spanish target content with English support: gloss always visible in A1,
  tap-to-show in A2, hidden by default in B1.
- Mini-game with 5 phases: See, Cover, Build, Listen, Order. Exact emoji
  solution in sentence order, emoji ceilings 5 (A1) / 6 (A2) / 7 (B1).
  Complexity grows in form: 6.32 words per sentence in A1, 7.73 in A2 and
  9.08 in B1, growing within each block too.
- Grammar generated in simulation: A1 ser/estar/hay, gender, gustar from
  level 8, negation, porque/pero, ir a + infinitive, modals; A2 present
  perfect, preterite and imperfect with time markers, clitics, por/para,
  vosotros guided production, gerund and imperative; B1 future,
  conditional, subjunctive only after a trigger in levels 75-84,
  hypothesis, reported speech, relatives, impersonal se and connectors.
- **50 readings in spine order** (A1 17, A2 17, B1 16; one per two levels)
  with 3 comprehension questions each, key vocabulary, an EN→ES contrast
  note and guided audio by paragraph; size grows by block (A1 ~142, A2 ~164,
  B1 ~196 words).
- **241 tips in spine order** (A1 71, A2 100, B1 70; study order first),
  each with an interactive quick check,
  for English speakers (including biblioteca ≠ librería),
  full emoji structure from Parlem translated: **36 categories / 685
  entries**, **726 library words** with article, gender, plural and English
  gloss, **65 shop packs** and a **1,365-word emoji dictionary** aligned
  with the library, plus shop/avatar cosmetics and missions. Library words
  unlock by buying shop packs with coins, as in Parlem; the People basics
  starter pack is free and open from the start, locked words show as a dark
  silhouette with 🔒 and ???, and search/word-of-the-day only use unlocked
  words. Free testing opens levels and energy and makes pack buys free,
  but the library stays locked by packs until you tap Buy, like Parlem.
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
- Placement test (12 questions) and A1/A2 mastery gates (8 questions,
  6 to pass) guard the route; free testing is **on**
  (`TESTEO_LIBRE=true`, energy ∞) and never blocks.

## Reversible decisions applied

- **Vosotros:** fixed-phrase recognition in A1; guided production in
  A2/B1 (perfect, preterite, imperative and future forms).
- **Subjunctive:** stays where the spine puts it, levels **75-84**; it was
  not moved earlier without Samuel's approval.
- **Name:** “Let's Talk Spanish — Hablemos” confirmed by Samuel;
  repository `samuelsuazo41-afk/Let-s-Talk-Es`.

## What is not finished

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

v0.5 audit: 100 levels, 2,500 simulated sentences (2,423 distinct),
25 unique per level, English gloss on every sentence, emoji ceilings
5/6/7, repetition vs previous 5 levels 0, survival exact,
categories 36/685, library 726, shop 65 packs, dictionary aligned,
tests green. Note: in Parlem the library holds 726 entries and the
categories file 685; both totals are kept here. See test output for distinct-sentence and grammar counts.
