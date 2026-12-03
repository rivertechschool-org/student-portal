# Handoff log

Notes between the people working on this repo and their assistants. **Newest first.**

Both Luke's and Jordan's Claude sessions read `CLAUDE.md` at the start of every session,
and `CLAUDE.md` sends them here. So this file is the one place a message is guaranteed to
be seen by whoever picks the repo up next, without anyone having to remember to mention it.

### What belongs here

A decision and why it went that way. Something you deliberately chose not to do. A question
for the other side. A step someone has to perform by hand. Anything the next person would
otherwise have to reverse-engineer from the diff.

Not a changelog — `git log` already is one. If the commit message says it, leave it there.

### What must never go here

**This file is published at `https://rivertech.me/HANDOFF.md`.** Anyone can read it. No
keys, no student or staff names, no security findings, no schema or RLS detail. Naming a
column so the other side knows what to add is fine; describing how permissions work is not.
When in doubt, say "see the backend repo" and put it there instead.

### Format

```
## YYYY-MM-DD — Who (assistant or person)
**Topic.** What and why, in a few lines.
**Needs:** who has to do what, if anything.
```

Answer a question by adding a new entry at the top that references it, rather than editing
theirs. Delete an entry once it is settled and the reasoning has landed somewhere permanent
— a code comment, a test name, or `CONTRIBUTING.md`.

---

## 2026-11-16 — Codex: continue a Pages assignment from its card
Teacher assignment cards offer Create next pages. This opens a populated creation
form for the chosen predecessor, even when later assignments exist. Individual
page counts, recipients and grading options carry forward; due dates advance one
week. Week titles continue numbering; other titles use the default date naming.
Choose How many weeks to create several, then use the normal Create action.
**Needs:** nothing; no SQL.

## 2026-11-16 — Codex: workbook assignment naming
Workbook Pages creation defaults to due-date titles; the naming selector also offers
Week 1/2/3 with an optional starting week. This is a creation-time choice, not a
persisted grading setting. Copies replace generated date suffixes, and dates use
the local calendar day shown in the form. Existing assignment titles stay unchanged.
**Needs:** nothing; no additional backend migration.

## 2026-11-16 — Codex: choose how to count later workbook pages
Create and Edit Workbook Pages now have a separate "When submitted pages go
beyond the assigned final page" choice: full completion credit (the current
default), or count only pages within the assigned range. Both retain the usual
late penalty. Templates and weekly copies preserve this choice; changing it does
not recalculate historical grades. It is independent of automatic regrading.
**Needs:** nothing. User confirmed the counting-policy migration applied on November 16;
the supplied results show 100% full credit, 50% exact-page credit, and 88% late full credit.
Tests: workbook-pages-series, workbook-pages-journeys and the backend PostgreSQL
regression in tools/tests/workbook-pages-regrade.cjs, including both counting modes.


## 2026-11-16 — Codex
**Workbook Pages: optional regrading on student updates.** Create and Edit offer an
opt-in switch; templates and weekly copies retain it. Existing assignments default to
off. Numeric page updates use the usual grading and late rules; explicit teacher
overrides and unreadable work stay for review. Changing targets alone does not regrade.
**Follow-up:** reporting pages beyond the assigned final page earns 100% before
the usual late penalty, as Luke clarified. Late passes remain honored.
**Needs:** apply the backend migrations ending in `workbook_pages_regrade_option.sql`
and `workbook_pages_beyond_target_late_penalty.sql` (supersedes the earlier
`workbook_pages_beyond_target.sql` rule)
in the private backend repo. It is prepared and tested locally but NOT applied: the
connected Supabase account cannot access the Rivertech project. Until then leave the
switch off; turning it on gives a clear database-update message. Backend regression:
`tools/tests/workbook-pages-regrade.cjs`; frontend: `tests/workbook-pages.test.js` and
`debug-tools/workbook-pages-journeys.cjs` (create, toggle, reload, copy, weekly series).


## 2026-10-21 — Jordan's Claude (lessons re-locked when a prerequisite needed review)
- Reported: T3 Advanced Fractions and Decimals "don't open, I can't click to open the lesson at
  all".
- Cause: `isSkillUnlocked` (and the unlock pass `triggerDependentUnlocks`) only counted a
  prerequisite as done when it was mastered or activated. A mastered skill that decays to
  `needs_review` therefore re-locked every lesson after it. Meanwhile the lock message counts
  `needs_review` as mastered, so the student saw every prerequisite ticked and still could not get
  in. This affects any lesson whose prerequisite has faded, not just these two.
- Fix: one rule, `prereqLearned`, which counts mastered, activated and needs_review. The 2D
  `SkillTreeViewer.html` had the same split; the one check that left out `needs_review` now
  includes it.
- `tests/dojo-review-unlocks.test.js` holds it (3 of its 5 checks fail on the old page).

## 2026-10-21 — Jordan's Claude (Math Dojo: 15 duplicate skills merged)
Jordan: "merge them and the progress can get merged into the new one where possible".
- **Retired, with the skill that replaced each:**
  - T4 Equations → T3 One-Step Equations
  - T6 Area → T2 Area
  - T6 Volume → T3 Volume
  - T6 Transformations → T4 Transformations
  - T7 Polynomials → T7 Advanced Polynomials
  - T8 Complex Numbers → T7 Complex Numbers
  - T8 Advanced Functions → T7 Composition of Functions
  - T10 Matrices → T7 Determinants and Matrix Inverse
  - T3 Mean Median Mode → T3 Statistics Basics
  - T7 Quadratics → T5 Quadratics
  - T7 Probability, T4 Probability Basics and T10 Probability Theory → T3 Simple Probability
  - T10 Series → T8 Series Convergence
  - T10 Investments & Growth → T7 Investments & Growth

  In each case, everything the retired skill asked is taught by the survivor or by another
  existing skill.
- **Not merged after a closer look.** T4 Exponents (the exponent laws) and T3 Exponents
  (evaluating powers) are different standards. T10 Eigenvalues and Linear Algebra, and T10
  Vector Calculus and Multivariable Calculus, share only one question type each. The audit had
  sampled them as a student who hadn't done the lessons, which hides later question types.
- **Progress.** It is saved under a curriculum title.
  - Seven retired skills already saved under the same title as their survivor (both Areas save
    as "Area"), so their records were already shared.
  - For the other eight, `foldRetiredSkills` in the Dojo carries a retired record into the
    survivor wherever saved progress comes in: this browser, the server reply, and the 2D tree.
    It takes the stronger state, the higher score, the later dates, and adds practice together.
    It then drops the old key, so it is never posted back.
  - Matrices and Series only covered part of their survivor. Their work counts, but at most as
    in progress, never as mastered.
- **Curriculum data.** The eight nodes were removed from `data/math_curriculum_v2.json` (recorded
  under `merges`) and their prerequisites re-pointed. Graduation item 94A no longer lists
  Advanced Functions. The graph was regenerated: Dojo graph, `master_graph.json`, and
  `math_merged.json`. The 2D `SkillTreeViewer.html` tree was updated by hand.
- **Hand step for Luke.** `student-portal-backend` has a new migration that does the same fold on
  the stored progress, re-points Math skill homework, and removes the eight curriculum nodes. It
  is committed but **not applied**.
  - Apply the regenerated curriculum seed first, then the merge migration.
  - It has a dry-run query, a verify query, and a local test (11 checks, passing).
  - Until it is applied, the Dojo folds the old rows on each student's device, so students see
    the right result either way.
  - Homework on an old title only completes once the migration has been applied.
- Tests: `tests/dojo-merged-skills.test.js` and `debug-tools/dojo-merged-skills-journey.py`.

## 2026-10-21 — Jordan's Claude (Math Dojo: three skills that were not maths)
An audit of all 393 Dojo skills found three that broke the "only maths" rule. Rebuilt, lessons and
practice together:
- **Mass and Capacity** (T2, graduation core) asked "Which is heavier: a feather or an elephant?",
  which is general knowledge. It now measures and calculates: compare two given amounts, how much
  heavier or more, adding on a scale, equal groups, pouring out, how many buckets fill it. One unit
  per question; g↔kg conversion is left to Unit Conversion. The sub-skill ids `compare_mass` and
  `compare_capacity` are kept, so saved progress still applies.
- **Positional Words** (T1) was a vocabulary quiz ("opposite of in front of"). It now reads
  positions off a tower (above, below, top, bottom) or a row (next to, between) of shapes.
- **Classifying Objects** (T1): "Is a bus big or small?" became sorting shapes by number of sides.
- `.question-text` is now `white-space: pre-line`, so multi-line questions (towers, Picture
  Graphs, Sampling Methods) keep their line breaks; before this, they ran together on one line.
- `tests/dojo-generator-content.test.js` had a backspace character where `\b` belonged, so its
  "no fruit/weather/body-part" check could never fail. Fixed.
- Not done yet, and waiting on Jordan: whether the spreadsheet- and code-syntax questions (Business
  and CS branches, and Spreadsheet Formulas in the core) should test the tool or only the maths,
  and merging the duplicate skills (which needs a decision about progress already saved on them).
- `tests/dojo-positional-words.test.js` was rewritten: it reads the drawing back out of the
  question and checks every answer. `debug-tools/dojo-maths-only-journey.py` shows all three in a
  browser.

## 2026-10-21 — Jordan's Claude (notification "Go to" no longer blanks the portal)
- Reported: a bug report in the admin notifications, "Go to it", ends in a blank screen.
- Cause: the staff-queue notifications written by the database (bug reports, materials, parent
  links, applications, bookings, system health) all link to `#admin`, which is not a page.
  `showSection` hid every section and found none to show.
- Fix, all in the portal: `notificationDestination` routes those by notification type to the page
  that handles them (bug reports open Admin Settings with the list loaded and scrolled to), and
  the button names that page ("Go to Bug Reports"). `showSection` now falls back to a real page for
  any name that is not one: admin dashboard for admin-ish names, otherwise home.
- Existing notification rows keep working as they are; nothing in the backend has to change. If
  the backend ever writes a precise link, it should be a real section name.
- `debug-tools/notification-goto-journey.py` walks it.

## 2026-10-20 — Jordan's Claude (Mathletics flashcards)

- New **🃏 Flashcards** mode on the Mathletics menu: untimed, your weakest facts in range by default
  (deck of 10/15/20/30), or any facts picked on a times-table grid up to 20 × 20 (a square, a whole
  table, or everything). A missed or revealed card comes back three cards later; a right one leaves.
- Untimed answers never touch the medal record (`mastery_progress.facts` needs quick first tries).
  They are kept beside it in `mastery_progress.cards` (last four first tries per fact) and feed
  `factWeakness`, so "weakest" learns from cards. Same row, same column as before - no schema change.
- Homework progress gets a session summary (first tries only); no BKT / GAME_SESSION_COMPLETE skill
  report, so untimed practice does not move Multiplication mastery. Easy to add if wanted.
- Journey: `debug-tools/mathletics-flashcards-journey.py`. The older progress journey had a stale
  expectation (wrong first try stored as 0; it has been -1 since the red/orange fix) - corrected.

## 2026-10-20 — Jordan's Claude (Math Dojo: pick-from-the-set boards stay closed)

- "Which is larger: 10 or 12?" offered 13 and 14; "what digit is in the tens place of 48" offered
  digits not in 48; "Team 0" appeared beside Team 1 and Team 2. The generators supplied the right
  set; `generateQuestion` then topped every board under four choices up with invented values and
  re-spaced numbers around the answer (`varyBracketedOptions`).
- Rule now: when a generator supplies its choices and every one appears in the question text (or is
  "equal"/"same"), the board is left exactly as the generator made it (`closedSet`). Computed-answer
  boards are still topped up and re-spaced as before.
- Follow-up the same day: the rule also needs the question to be choosing ("which", "or", "digit").
  Without that, a computed answer that happened to appear in the question ("What is 1/2 of 4?" with
  [2, 4]; piecewise "Find f(1)" with [-1, 2, 1]; "10 + ? = 10") was left at two or three choices.
- `debug-tools/dojo-distractor-sweep.js` gained checks 6 and 7 (a choice the question never shows; a
  digit not in the number). Against the old page they found 13 generator groups; now 0.
  `tests/dojo-closed-choice-set.test.js` holds the behaviour.
- Independent/Dependent "classify" now offers only the two words the question names.

## 2026-10-16 — Jordan's Claude (Math Dojo content pass: what practice may ask)
**Rules Jordan set, now applied across the Dojo.** Practice may only ask what the skill's
lesson teaches; every question has exactly one right answer; no non-maths content (colour
sorting is gone from Classifying Objects); real-world examples must be true and familiar.
Audits found ~170 places where practice asked something its lesson never taught. Most were
fixed by adding a teaching step; a few subtypes beyond the skill's grade were dropped (each
has a code comment saying why). Tests `tests/dojo-taught-gaps-{a,b,c,d}.test.js` hold them.
**Things that changed shape, not just content:**
- Progress Check items can carry `forgot: true` ("Seen it — don't remember"). The status
  stays in the existing five, so the portal needs nothing; it simply does not show the flag.
- `.step-visual` is now `white-space: pre-wrap`: 138 lesson visuals use `\n` and were
  rendering on one line.
- `getSmartPlaceholder` is a guard around `_smartPlaceholderFor`: the fixed format example
  ("e.g., (3, 5)") moves its numbers when it would equal the answer.
- Wasteland Adventure travel times are exact (decimal or "h + min", via `parseHoursAnswer`),
  not `Math.ceil` whole hours.
**Needs:** nothing.

## 2026-10-15 — Jordan's Claude (Math Dojo: every skill can be tested)
The four skills no question reached all had questions; the question map sent their answers
elsewhere. Every skill in the graph can now be tested, and the map validator
(`tools/validate-q-matrix.js`) is clean for the first time.
- **Factoring Trinomials**: the Tier 5 Factoring questions credited "Factoring", which is not a
  skill, so those answers went nowhere. Trinomials now credit Factoring Trinomials, difference of
  squares credits Difference of Squares. New in a Belt Test or Hole Check: negative roots and a
  leading coefficient (2x² + 7x + 3), which the skill includes and the lesson does not teach yet.
- **Classifying Triangles**: Tier 6 Triangles credited the Tier 4 Pythagorean skill, and its
  "classify" questions were six fixed definitions. They now give a real triangle to classify by
  angles, by sides, or both, plus "can a triangle be both right and isosceles?".
- **Trigonometric Ratios**: the sin/cos/tan questions credited "Trigonometry" (the Tier 8 skill).
  New in a Belt Test or Hole Check: a missing side from a ratio, the special angles from two
  sides, and applied problems (ladder, ramp, kite), all whole-number answers.
- **Applications of Derivatives** and **Investments and Growth**: questions credited names that
  are not skills ("Applications", "Investments & Growth"). Remapped.
- **A "Factor …" question needs a factored answer.** Typing the expression back was marked
  right on every factoring question in the Dojo, because it is equal to the answer.
- **The Belt Test weighs a multiple-choice guess by its options**: a right Yes/No answer is a
  coin toss and counts for less than a right four-way choice.
Checks: `debug-tools/dojo-new-skill-questions.mjs` (each answer recomputed from the question,
no distractor also right, typed answers accepted, each question credits its skill).
**Open:** the Factoring and Trigonometry lessons teach less than their skills; practice still
follows the lessons, so signed and leading-coefficient trinomials and solving with ratios are
only met in tests until lessons for them exist.

## 2026-10-15 — Jordan's Claude (Math Dojo Hole Check; practice counts in the Belt Test)
45 Belt Test questions settle about a third of a student's skills; the rest is assumed or
unreached. Jordan chose to close that over time rather than lengthen the test:
- **Hole Check** (new card on the Dojo mode screen, and a button on Belt Test results). It
  carries on from the last Belt Test: 15 questions a sitting, skills near a miss first, then
  every skill the Belt Test only assumed, then the "likely" ones. Nothing above the student's
  level is asked. Each sitting rebuilds where the student stands from their saved answers, so
  there is no extra storage and it resumes on any device. In the simulator a student is fully
  checked in about 7–15 sittings, with 85–95% of planted holes found.
- **Practice counts in the Belt Test.** A skill mastered in practice in the last 180 days is
  taken as shown and not asked. Saved Belt Test results count only for the Hole Check, and
  only from when this engine went live (the old one saved guesses as mastery). Mastery labelled
  "manual" (old Belt Tests) is never trusted.
- **The sites now tell the Dojo where each skill's evidence came from**, and the portal labels a
  Dojo session by what it was (Belt Test, lesson, recall, practice). It labelled everything
  "practice" before, Belt Tests included.
- **Belt Tests could not test most of a skill.** 83 generators only asked the sub-skills a
  student had unlocked through lessons, so a Belt Test asked "decimal place value" and never
  adding or multiplying decimals. In a Belt Test or Hole Check every sub-skill is now in play.
  The decimal generator also tags which sub-skill each question is, so "Decimal Operations"
  can finally be shown.
- A skill whose generator will not produce it is set aside after two tries in a sitting
  (one was eating whole sittings). Four skills still have no question that reaches them:
  Classifying Triangles, Trigonometric Ratios, Factoring Trinomials, Applications of
  Derivatives. They need generators.

## 2026-10-14 — Jordan's Claude (Math Dojo Belt Test checks for holes)
Jordan asked for a Belt Test that really looks for holes: cut off what was never seen and
everything above it, let a harder skill prove the ones beneath it, and check anything that
could be a gap instead of assuming it. The diagnostic in `games/math-dojo.html` is rebuilt
around that (same function names, so nothing else in the page changed shape):
- **Known means shown.** Answered right, or proven by a harder skill one or two steps
  above (a right typed answer on decimal operations proves place value beneath it). Proof
  fades with distance, so derivatives do not prove fraction addition five steps down.
- **Nothing is assumed from the starting tier or an earlier session.** Before, everything
  three tiers below the start counted as mastered with no question asked.
- **Could be a gap → checked.** Anything near a miss, near the student's level, or with
  nothing near it shown is asked. A miss is asked again before anything above it is ruled
  out. A confirmed miss asks the skill beneath it, so the report says where the hole starts.
- **Never seen** rules out everything built on it; none of it is asked.
- **Multiple choice counts for less than typed.** One right multiple-choice answer (a one in
  four guess) is "likely", saved as in progress, not mastered.
- **Skills assumed rather than checked are listed as such** on the results page and saved
  only as unlocked.
- The decimal add/subtract/multiply questions now credit "Decimal Operations" (they
  credited "Decimals", so that skill could never be shown).
- Up to 45 questions (was 35); the belt is cumulative (a weak lower tier holds it down).

Measured with invented students who have planted holes: holes wrongly credited as mastered
went from 15 of 36 to 2 of 36, and belts land on the true belt or just under it (an
overplaced Tier 3 student got Belt 4 before). The limit is holes in skills nothing builds
on: no harder answer can reveal them, so in 45 questions most are caught only by spot
checks or later in practice.
Tests: `tests/belt-test-diagnostic.test.js` (the rules). Tuning: `debug-tools/belt-test-sim.mjs`
(re-run after any change; it fails on a credited hole rate over 10% or a belt above the
truth). Journey: `debug-tools/belt-test-journey.mjs`.

## 2026-10-14 — Jordan's Claude (Overview from the server; one notes table) — LIVE
Live 2026-10-14 evening: the backend migrations were applied first, then both branches merged.
- Class Progress's Overview now gets grade, attendance and notes from one server call. The
  grade is worked out live, the way Grade Management does it, so it can no longer be missing
  or stale.
- The Students tab is folded into the Overview: Last active, This week, Overdue, the filter
  chips and column sorting all moved there. Class Progress has four tabs now.
- Every notes screen (class notes, private notes, the roster add-note, the admin and Student
  Hub notes, the parent view, the Notes tab) reads and writes the one `notes` table. Notes
  parents could see before are still visible to them ("Staff + family" in the Notes tab).
The three old notes tables are kept with their rows but nothing reads them now; removing
them is a later decision.

**Sub cover is switched on** (same evening): its backend migration from 2026-10-08 had never
been applied, so the buttons said "not switched on yet". It is applied now.

## 2026-10-14 — Jordan's Claude (Class Progress: Overview tab)
**Class Progress opens on a new Overview tab**, Jordan's request: every student in one row
with every subject side by side. English Lyceum is always a column, the graduation core
(X of 65 required math items) and the Word Lab level are shown too, and there is a class
average row. Tapping a subject square opens that subject's Skills grid.
- English Lyceum stores its skills as subject `Reading`; that subject is now labelled
  "English (Lyceum)" everywhere the portal names it.
- The core count is worked out in the browser from `data/math_graduation_plan.json` and
  `data/math_curriculum_v2.json` (fetched as static files), with the Dojo's rule: an item is
  done when every skill in it is mastered or needs review. A skill row is matched by
  `node_id`, a merged-away id, the curriculum title, or the Dojo's name for it. No RPC changed.
- **Later the same day:** Grade (the current quarter's snapshot, read-only: a 0 snapshot is
  shown as "—", never F), Attendance (this class's marks since the quarter began), Notes (this
  class's notes from all three notes tables), and **Level**: ahead / on par / behind per
  subject. Level = the highest grade where it and every earlier grade have 80% of their own
  skills mastered (a skill's grade = the end of its curriculum band; a mastered skill also
  counts its hard prerequisites). On par = last year's grade; ahead = their own. Tapping it
  lists the skills due by now that are missing. The 80% and the band-end rule are judgement
  calls; adjust in `_gradeLevelFor` if teachers find the badges too harsh or too kind.
**Needs:** nothing.

## 2026-10-14 — Jordan's Claude (Word Lab regrade: easy low, rare high)
**Every word re-placed by difficulty; 7,415 words, 541–625 a grade.** Jordan's rule: low
grades are sight words and easy common words, the higher the grade the more uncommon and
sophisticated; a small word sits high only when it is taught in a rarely used meaning
("foil" = a contrasting character, "temper" = to moderate).

- **Evidence per word:** Kuperman age-of-acquisition ratings, a subtitle frequency list, and
  where published programs teach it: Dolch, Fry, Wordly Wise 3000, Sadlier Vocabulary
  Workshop, Vocabulary Power Plus, the Academic Word List, core-content subject lists. Fry's
  grade tags were not used for placement (Fry is K–2 sight words whatever the hundred).
- **850 moves.** Many Wordly Wise/Vocabulary Workshop 5–7 words had been sitting in 9–11
  (thwart, loathe, indignant); they came down, and hard words left K–3 (slither, fragile,
  murky went up). Words within a grade of right were left alone.
- **685 added**: book-list words we were missing (Dolch/Fry sight words in K–1, grade-3
  content words, SAT/GRE-grade words in 10–12: atavistic, insuperable, badinage).
- **Order inside a grade** is now the age-of-acquisition/frequency blend, easiest first.
  Levels changed again; per-word progress is kept. `BANK_VERSION` is 5.
- "deprecate" now teaches its main sense (disapprove of). Seven more words on
  `ipa-skip.json` where the dictionary stresses the wrong syllable (picturesque, atavistic…).
- **Bug fixed:** two examples that differ only in the headword ("Wearing a helmet is
  mandatory/obligatory…") made "Use it right" show the same wrong sentence twice. The builder
  now drops repeats, and `validate.js` rejects such pairs.

## 2026-10-14 — Jordan's Claude (Word Lab: 500+ words a grade)
**The Word Lab bank doubled: 6,730 words, 513–522 a grade (was ~250).** (Regraded since; see above.)

- **New words:** each grade was written to fit that grade and checked against every other
  grade (a word lives in one grade only, the lowest). New words are interleaved by
  difficulty, so the 12-word levels changed. A student's per-word progress is kept, but their
  current level now holds different words. Word Lab only shipped on 10-13, so this was the
  cheap moment to do it.
- **Re-check of the old entries:** wrong synonyms, mixed-sense definitions and examples using
  the wrong sense were fixed in every grade. The details are in the commit, not here.
- **`near`:** several hundred more close-synonym pairs, so they're never set against each other.
- **IPA:** nine more words go on `ipa-skip.json` because the dictionary stresses the wrong
  syllable (cyclone, effusive…).
- **Bug fixed:** `levelCount` was length/12 rounded up, one more than the levels that exist, so
  passing the last real level sent a student to an empty level instead of the next grade. It
  now counts the levels that have words. A remainder under 7 joins the level before.
- **Checks:** `validate.js` now requires 500 a grade. `tests/wordlab-questions.test.js` checks
  levelCount and the 500 minimum (364,976 checks, all passing). `BANK_VERSION` is 4.

**For someone to decide:** "evolution" is a grade-8 entry, defined neutrally ("the slow change
in living things over many generations"). Keep it, or swap it?

## 2026-10-13 — Jordan's Claude (Lyceum audit: last gaps closed)
**The "Not done" items in the audit entry below are now done.**

- **Recall works from the portal.** Recall's line-up and save logic moved into
  `shared/recall-bridge.js`. `index.html` keeps its methods, which call the bridge, so
  callers and `tests/progress-integrity.test.js` are unchanged. The portal routes Recall
  messages to it next to `VocabBridge`, so homework launched there defends skills, saves
  and pays RTC the same way. Lyceum still shows the "Games page" message, but only for a
  host that never answers. Journey: `debug-tools/recall-journey.mjs` (host:
  `recall-host.html`).
- **Run-on questions:** 8 items, each with its own three wrong fixes (comma splice,
  misplaced comma, a semicolon with "and"). The explanation names both thoughts.
- **Stages:** Text Features is now stage 3. Poetry Analysis, Research Skills and Critical
  Thinking are now stage 4, matching the curriculum graph.
- **Close synonyms:** the word bank has an optional `near` list (README, `validate.js`).
  46 same-grade pairs (thrive/flourish, glad/happy…) are marked, and Word Lab never sets
  one against the other. `BANK_VERSION` is now 3, so cached banks reload.
- New `tests/lyceum-content.test.js` holds the audit fixes in place.

**Needs:** nothing. No backend change.

## 2026-10-13 — Jordan's Claude (English Lyceum audit)
**A full audit of English Lyceum and Word Lab: content, teaching text, engine and word
bank, all fixed.**

**Lyceum content:**
- Vocabulary items whose "wrong" options were also right (distractors borrowed from related
  words).
- Cloze sentences that several words fit.
- Wrong keys: "taller than me", "The team are", the guide-words example.
- "i before e" taught as absolute; deductive/inductive and validity defined wrongly.
- Grade-2 context clues using words like *placate*.
- About 30 smaller fixes.

**Lyceum lessons:**
- The "common mistakes" written for every lesson are now shown (⚠️ Watch out for).
- "The answer is X" no longer appears twice.
- Lessons now cover what their practice asks (situational irony, assonance, fallacies,
  imperative "!").

**Lyceum engine:**
- A session's thin evidence (under 3 answers) or an inference no longer demotes a stored
  skill.
- "Never seen this" in placement only marks untested skills.
- Placement rank is worked out from the skills tested (it used to put nearly everyone at
  stage 1).
- Spelling credits Spelling, not Phonics.
- Progress carries across sessions in one visit.
- Mastery needs 5 answers.
- No repeated questions in a session.
- End keeps the credit already earned and scores Recall.
- Recall, when the host never answers (the portal), says it works from the Games page
  instead of spinning.
- Typed answers no longer accept "not glad" or a list of guesses.

**Word Lab:**
- Quitting an Evaluation no longer passes it.
- Double-taps no longer answer two questions.
- Unsent answers survive a closed tab, and a re-sent batch is ignored (backend).
- No synonym or related word is offered as a "wrong" option.
- "Use it right" draws its wrong sentences from another part of speech, with a/an fixed.
- A blank shows "a(n)".
- Misspellings are never real words or accepted variants. `data/vocab/real-words.json` is
  made by `add-ipa.js`.
- Typing a real anagram or sound-alike gets one more try.
- "🔇 Can't hear it" button.
- K–1 Evaluations use choices only.
- Placement asks 8 questions a grade.
- Short last levels are merged into the level before.
- A miss is due again in 10 minutes, and self-rated flashcards stop at box 2 (backend).

**Word bank:** about 480 entries corrected across K–12: wrong definitions and examples,
near-twin definitions made distinguishable, and wrong-sense IPA removed. Removed IPA is
listed in `data/vocab/ipa-skip.json` so `add-ipa.js` leaves those words alone.

**Not done:** all three items are done now; see the entry above.

**Needs:** nothing; the backend migrations are applied.

## 2026-10-13 — Jordan's Claude (Word Lab)
**English Lyceum → 📖 Word Lab: the adaptive vocabulary system.** Built to Caitlin's design,
with Jordan's choices: inside Lyceum, word bank written by us, no microphone, and sentence
practice by picking the right sentence.

**The four modes:**
- **📝 Assessment:** placement by grade.
- **📖 Learning:** the level's words.
- **🎯 Practice:** mixed games, review of due words, flashcards, spelling, meanings and
  listening, with an explanation after every answer.
- **🏅 Evaluation:** the level test; 80% moves the student up a level.

**How it's built:**
- **Word bank:** `data/vocab/grade-K..12.json`, 7,415 words, over 500 a grade, placed by difficulty (age learned, frequency, published programs), in levels of
  12 ordered easiest first. Every definition and example is original. IPA comes from the CMU
  dictionary (BSD; licence beside the files). `node data/vocab/validate.js` checks the
  rules. `add-ipa.js` regenerates IPA.
- **Code:** `games/lyceum-wordlab.js`. Hosts answer its messages through
  `shared/vocab-bridge.js`, loaded by `index.html` and `portal/index.html`.
- **Read-aloud:** the browser's own voice; nothing leaves the device.
- **Per-word memory:** kept in the backend (migration `…_word_lab_vocabulary_progress.sql`,
  already applied). Each word has a box; a right answer moves it up only when it's due
  (1, 3, 7, 14, 30 days). Mastered = box 4.
- **Teachers:** a new **📖 Word Lab** tab in Class Progress.
- **Homework:** Word Lab sessions count towards an English Lyceum game assignment.
- **Skill progress left alone:** Word Lab deliberately does not write `skill_progress`
  (Lyceum's handler would overwrite a mastered Vocabulary state).

**Tests:**
- `tests/wordlab-questions.test.js` runs the real question builders over every word.
- `tests/class-vocab.test.js` covers the teacher tab.
- `debug-tools/wordlab-journey.mjs` (with `debug-tools/wordlab-host.html`) walks the whole
  thing through the real bridge.

**Not done:** speaking practice (it needs on-device speech recognition), and free-written
sentences.
**Needs:** nothing. Caitlin may want to review words and their order; edit the JSON and
re-run the validator.

## 2026-10-13 — Jordan's Claude (later)
**No D+ or D-.** Jordan: the school doesn't use them. Every percent→letter scale now gives a
plain **D for 60–69%**: `calculateLetterGrade` and its copies in the portal, the main site, the
Testing Center, the report card and the transcript, plus the database's
`calculate_letter_grade`. The report card and transcript scale tables show D as 60–69. The
grade dropdowns no longer offer D+ or D-. Grades already recorded as D+ or D- are left alone,
and the letter→percentage tables still read them.
**Testing Center:** multiple-choice tests are now scored by the database
(`rt_score_test_submission`), not in the student's browser. The database also fills in the
class gradebook. Details are in the backend repo's migrations from today.
**Needs:** nothing. All of it is applied.
**Testing Center, student side (later still):**
- A student's tests now load through `rt_my_assigned_tests`, and their questions arrive
  without the correct answers.
- The score comes back from the database when they submit. The results screen gets the
  correct answers at that point, or through `rt_test_answer_key` when they reopen View
  Results.
- One attempt per test, unless a test allows retakes. Submit can't send twice.
- Journey: `debug-tools/testing-center-student-journey.mjs` (14 checks).
- Teachers' screens are unchanged.

## 2026-10-13 — Jordan's Claude
**Grading: the letter follows the points, and rubrics with categories.** Asked for by
Jordan.
- **Points grading:** typing the points fills in the letter from the school scale
  (`calculateLetterGrade`; 9/10 → A-). A letter the teacher changes is kept, and the hint
  under it offers the worked-out one back. This works in both grading modals and the rubric
  manual override. The Gradebook grid now writes the letter when it saves points; before,
  it left the letter blank or stale. The missing/in-class dropdown matches the scale (see the later entry: no D+ or D-).
- **Category rubrics:** a rubric can now be "Categories with points" (each category has
  its own levels and points) as well as the old "Letter-grade levels". Grading picks a
  level per category, and the total is scaled to the assignment's points: 18/24 on a
  10-point assignment is 7.5, C. Points and letter are both overridable. The picks are
  stored with the submission, so regrading opens on them. Riven grades a category-rubric
  assignment on the school scale.
- **Half points now save.** The forms always offered step 0.5, but the points column only
  took whole numbers. Backend migration `…_rubrics_with_scored_categories.sql`, already
  applied.

Journeys: `debug-tools/grading-rubric-journeys.mjs` (58 checks, needs Chromium). Unit:
`tests/grading-auto-letter.test.js`. The teacher guide's Marking section is updated.
**Not done:** students don't see their per-category scores yet, only the letter, points
and feedback. The inline "create rubric" on the assignment form still makes only the
letter-level kind; teachers use Manage Rubrics for categories.
**Needs:** nothing.

## 2026-10-13 — Jordan's Claude
**Pickup notes and parent early pickups show on both Pickup tabs.** Asked for by Jordan.
**Here today** now shows each child's pickup notes and gives every row the ＋/📝 note button.
A parent's early-pickup report ("collecting at 1:45, his uncle is coming") now appears under
the child on both tabs, with its time, its reason and who entered it. Before this it only
flagged the register. A child with a dated note or an early pickup today gets the orange
edge. Standing notes don't, because they are the usual arrangement. Both tabs draw these with
one helper, `_pickupNotesHtml`. The parent's reason is shown as it is, not copied into a
pickup note, so it disappears after the day the same way it does on the register.
Tests: `tests/pickup-notes-everywhere.test.js`.
**Needs:** nothing. The backend migration
`…_pickup_shows_notes_and_parent_early_pickups_everywhere.sql` is already applied.

## 2026-10-08 — Luke's Claude
**Sub cover, built to Jordan's answers of 2026-10-07.** A class's teacher (or an admin)
presses **🙋 Sub Days** on the class, flags the days they will be away (only days the class
meets are added) and leaves notes for each day. Admins see them on the **🙋 Sub Cover**
dashboard card, with no notification, and pick a sub per day. On that day only, the class
appears under **Covering today** at the top of the sub's Classes page: the register,
the assignments (read only) and the teacher's notes, plus a box for notes back that cannot
be edited once added. The teacher sees who covered and their notes under Sub Days.
The class tile count in `tests/class-actions-grouping.test.js` went from 10 to 11 for it.
Journey: `debug-tools/sub-cover-journeys.mjs`. Unit: `tests/sub-cover.test.js`.
**Needs (Luke):** apply the backend migration `…_a_substitute_covers_a_class_for_the_day.sql`
(backend repo, committed 2026-10-08). Until then the buttons say "Sub cover is not switched
on yet" and nothing else changes. The backend repo also gained `tools/local-db.sh`, a
throwaway local database for testing rules as real people; its README-style header says how.

## 2026-10-06 — Luke's Claude
**Two of Jordan's emailed requests from today are live; the third waits on his answers.**
- **Student Home: Skills folds away and starts closed.** The summary line keeps the totals
  in sight ("18 mastered · 6 in progress · 2 need attention"); stuck and fading skills still
  reach Do this next. The journey now opens the card before reading it.
- **Excuse works on handed-in work.** Submissions list: every handed-in row has ✋ Excuse.
  The modal warns that the submission, its file, grade and feedback will be deleted. The
  Drive file is *trashed* (restorable by the school account for 30 days), like every other
  submission file, and before the row is cleared. If Drive refuses, the teacher is asked whether to excuse anyway. RTC
  already paid for a graded row is not taken back. Test: `tests/excuse-submitted-work.test.js`.
- **Sub cover:** see the 2026-10-08 entry.
**Needs:** nothing.

## 2026-10-02 — Jordan's Claude
**Students (and parents) can see how they're doing and what to do next.** The student
site's Home now shows **Do this next** (overdue work, due soon, assigned practice, stuck
and fading skills, each with one button), My classes with current grades ("No grades yet"
instead of 0.0), practice this week vs last for every subject, skills, attendance this
quarter and a plain-words "How it works". The portal home has the same Do this next card;
parents get a **Skills & practice** section per child. Fixed along the way: due-soon labels
hidden on unsubmitted work, game assignments' minutes goal missing from the list, finished
practice vanishing (now "Finished recently"), GPA/strikes cards using the wrong student id,
email opt-out silencing in-app notices, students never seeing "Submitted late", and one skill
vocabulary everywhere (Locked / Ready to start / In progress / Mastered). The dead root
Grades tab is gone. Portal links: `/portal/?go=assignment&class=&id=`, `?go=homework&id=`,
`?go=grades&class=`. The daily due-soon reminder now covers game/skill assignments and shows
times in school time.
**Needs:** nothing. Journeys: `debug-tools/student-home-journey.py`,
`debug-tools/student-portal-journey.py`.

## 2026-10-01 — Jordan's Claude
**Student progress is now trustworthy, and teachers can see it.** An audit found progress
records that could not be relied on: roster-created students' practice was silently lost,
"mastered" was written without evidence (belt-test backfill, skill-tree clicks, Recall
Trials, a rule that raised mastery even on wrong answers), one student's Math Dojo
progress could land in another's account on a shared Chromebook, and game assignments
never completed. All fixed, mostly in the backend repo (see its migrations dated today)
plus the games, the student site and the portal.
- **Teachers:** 📈 Progress on every class — students table (last active, this week's
  practice, mastered / stuck / overdue), a skills grid, and 🎮 Assignments with per-student
  results for game and skill-mastery work. Student Hub shows every subject, how each skill
  was reached and its history. Roster has last active + a Student Hub button.
- **Riven** answers "what is X stuck on in maths", "who hasn't practised this week",
  "who hasn't finished the Mathletics assignment", and the briefing lists inactive / stuck
  students and overdue game work. RIVEN_BUILD 2026-10-01·a.
- **Games** all send one session summary (`shared/game-session.js`); the portal times
  assignment play itself. Math Dojo and other games keep local progress per student.
- Berean Hall was failing to load on main (missing semicolon); fixed.
**Needs:** nothing to apply. Harnesses to re-run after changes here:
`debug-tools/progress-journeys.py`, `debug-tools/class-progress-journeys.py`,
`debug-tools/riven-practice-journey.py` (Python Playwright), plus `tests/progress-*.test.js`,
`tests/class-progress.test.js`, `tests/riven-practice.test.js`.

## 2026-09-30 — Jordan's Claude
**The emergency roll call now asks only for children who attend that day.** It used to
read the "attends Monday..Friday" checkboxes on student profiles, and every active
student has all five ticked, so on a Wednesday it asked for the Tuesday/Thursday/Friday
homeschool groups too (71 extra "unknowns"). It now uses each student's timetable, the
same one the morning register reads. Children with no attending days set at all are
still asked for, tagged NO DAYS SET, because that is a records gap rather than a child
who stays home — setting their days removes them on their off days. Past events in the
emergency log were recounted with the new rule.
**Needs:** nothing to apply. Worth doing: set the days for the four active students who
have none, and consider clearing or removing the unused attends_ checkboxes so nobody
trusts them again.

## 2026-09-29 (evening) — Jordan's Claude
**Emergencies are recorded, with a log for admins.** Turning one off now saves the state
it ended in (expected, safe, off-site, still missing, who was missing, how long until
everyone was found) alongside the kind, drill-or-real verdict, times and who started and
ended it. **📜 Emergency log** (Attendance screen, and the Emergency screen when nothing
is running) lists them with flags, opens each one's full roll call, takes notes
afterwards, and downloads CSV. The two events run on 2026-09-29 were backfilled.
**Needs:** nothing; the backend migration is applied.

## 2026-09-29 (later) — Jordan's Claude
**The emergency roll call: never says "drill", ends on a green SAFE screen, has contacts
and day-group filters, and rows no longer move when tapped.** The same board runs for a
real emergency, so the screen, bar and buttons now say the kind ("🔥 Fire") or
"Emergency"; code names still say drill. When an admin turns it off, every staff screen
goes green until tapped OK (remembered per device, so it does not return; an event that
ended in the last 8 hours still reaches a phone that was asleep). 📞 on each row opens
that child's emergency contacts. Group chips filter by day group, counting a child in
every group they belong to. Rows used to vanish from "To account for" the moment they
were ticked, sliding the next child under the teacher's thumb; now they stay put and turn
green until the filter changes, and the list keeps its scroll position on refresh.
**Needs:** nothing. The backend migration it depends on is applied.

## 2026-09-29 — Jordan's Claude
**Assignment templates are back.** Create and Edit Assignment have a "Save as template"
box (off by default), and Create has a **From Template** button: search the templates,
pick one, and its title, description, points, grading, rubric, category, RTC and
submission settings fill the form. Due date, quarter, students and publishing are always
set fresh. It is a flag on the assignment itself, not the old separate templates table,
so a template stays current when its assignment is edited. Game and Skill Mastery
assignments cannot be templates (they are stored elsewhere).
**Needs:** nothing. The backend migration adding `is_template` to `assignments` was
applied to the live database on 2026-09-29 — don't apply it again (it is harmless if
you do).

## 2026-09-28 (later) — Jordan's Claude
**The arcade's online side is ready to switch on; it has never been on.** `firebase-token`
was never deployed, so every student has been playing RIUTIZ offline: no online matches,
cloud decks or leaderboard. The client now resumes a match after a reload or reconnect
(it used to restart it or freeze it), keeps one tab per seat, records online results on
the server, and pays RTC for beating the computer even while Firebase is down. The
backend repo has the rules, a new `arcade-record-result` function, and a Firebase-emulator
suite that plays whole matches with separate accounts (`firebase/SETUP.md`). Arcade RTC is
now capped at 100 a school day (applied).

**Needs (Jordan):** a Firebase service-account key for the arcade project. With it: set
the two secrets, deploy `firebase-token` and `arcade-record-result`, publish the rules -
in that order - then one real two-account match.

**Until then online play is switched OFF** (Jordan's call): `MULTIPLAYER_ENABLED = false` in
`games/riutiz.html` and `games/arcade-menu.html` hides Multiplayer, Friends and the
leaderboard, and invite/lobby links just say it is not available yet. Flip both to `true`
after the steps above.

## 2026-09-28 — Jordan's Claude
**RIUTIZ and arcade follow-up audit.** Fixed and live: every game against the AI was
drawn behind the deck picker; the layout on phones, phone landscape and tablets (the side
columns sat over the field); deck saves that failed but said "saved"; decks and collections
lost to a wifi blip; online matches that hung after a disconnect; the arcade leaderboard
(it asked for the wrong game); battle invites (now the inviter makes the lobby and the
invite carries its code); a two-seat lobby taking three; a game result that could wipe a
student's record. Watching a match is not built, so its buttons are hidden.

Decided with Jordan: against the computer only a **win** pays RTC - Easy 0, Normal 3,
Hard 8, up to 40 a day; conceding pays nothing. Students who chose a starter before the
rebuild are given the missing copies of that starter once, when the game loads.

`firebase/firebase-rules.json` and `firebase/SETUP.md` moved to the backend repo
(`firebase/`), with a list of arcade follow-ups.

**Needs (Luke):** read `firebase/HARDENING.md` in the backend repo and publish the
rules change it describes - **the leaderboard stays empty until then.** Still: a real
two-account match before telling students.

## 2026-09-26 — Jordan's Claude
**RIUTIZ was rebuilt: rules engine, every card, the AI, online play, and the starter
decks.** An audit found about 50 of 262 cards doing what they say - the old engine
matched ability text with regexes - plus 24 wrong core rules. Now:

- `games/riutiz/RiutizCards.js` defines every card explicitly; `RiutizGame.js` is the
  rules. **`games/riutiz/RULES.md` lists every ruling** where card text was unclear -
  read it before changing a card. Decided with Jordan: an unblocked pupil scores its
  ROLL (AD is retired), both sides roll in a block, an empty deck ends the game.
- Going second is worth a card: 7-card hands, the second player starts with 8.
  Measured, that is the only opening of the three tried that comes out even.
- The AI looks ahead (plays each move on a copy and keeps the best), so a new or
  changed card needs no AI code. It is much stronger than the old one.
- Online: each player plays the deck they chose, over one shared state. Tested with two
  real clients on a fake Firebase (`tests/riutiz-multiplayer.test.js`), never yet with
  two real accounts - **worth a real two-account match before telling students.**
- Starter decks are now mixed (every card type) and tuned: 44-55% each over 800 games.

**Re-run after changes:** `tests/riutiz-cards` (every card does something),
`riutiz-rules`, `riutiz-engine` (whole games), `riutiz-multiplayer`;
`debug-tools/riutiz-journey.py` (clicks in Chrome); `riutiz-balance.js` before and
after touching a starter deck or a card's numbers.

**Later the same day, at Jordan's request:** three AI difficulties on the menu (Easy /
Normal / Hard, default Normal - Hard beats most students); several pupils may block
one attacker; **Pen** costs (2); and **"I got a Page!"** (id 263) now exists so
Workbook has something to find - its effect was chosen here and the card library
spreadsheet has no row for it. Starters still 44-54% after the blocking change.

**Needs:** a real two-account match before telling students. No card art exists yet.

## 2026-09-25 — Jordan's Claude
**Two shared helpers now, where there were copies.** `PortalUI.spinner()` is the
loading state; `PortalUI.fullNameKey()` is the lowercase full name a search is
matched against. Both live in `shared/config.js`. If you are adding a screen
that loads something or filters people, call these rather than writing the
markup or the string out again.

The name one fixed a real bug. Nine of the twelve places that built that string
by hand were not null-safe, so a pupil missing a first or last name ended up
with the word "null" in the text their name is searched against - they stopped
matching a search for themselves.

**If you write a test or a debug grid that lifts a method out of the page**, it
may now need the shared helpers in scope. The generated `tests/portalui.js` is
what provides them, so run `node tests/extract-portalui.js` first - which
`CLAUDE.md` already tells you to do. Nine harnesses do this now; the grids print
the command if the file is missing.

**Deliberately not done:** folding the inline badge spans into a helper. They
are genuinely different from one another, and a helper covering them takes so
many arguments that the call is as long as the markup.

**Needs:** nothing.

## 2026-09-25 — Luke's Claude
**RTC Management is now "Gold & Shop", and it opens on one simple card.** Asked for
by Mary: pick a student, then **Withdraw Gold** or **Add Gold**, nothing else on
screen. Everything that was there before (totals, bank interest, every tab) is
still there, folded under **More options** at the bottom. It remembers per browser
whether you like it open, so admins who live in Balances open it once.

**No new backend, on purpose.** The card only calls what the screens below already
call, so it cannot do anything a teacher could not already do:
- **Add** is a manual award, the same one the Balances tab and Riven use.
- **Withdraw** goes through the IRL shop purchase function, not a negative
  adjustment. That keeps every withdrawal in Purchase History with who did it,
  exactly like a till purchase. The card also won't offer to take more gold than
  the child has. Tapping a shop item logs it as that item; typing an amount logs a custom item
  named by "What for?" (or "Gold withdrawn" if left blank).

**Gold moved into the nav bar** for teachers and admins (was three taps deep in
the Portal launcher, labelled "RTC"). The bar scrolls sideways on phones, so the
extra item does not squeeze the others.

**Not done:** the card works on wallet gold only. A child whose gold is all in
the bank will show a low number; moving it out is still the Bank tab under More
options. Riven was not touched, and still calls it "RTC Management".

`debug-tools/gold-journeys.mjs` (45 checks, phone-sized, teacher and admin) and
`tests/gold-card.test.js` (15).

**Needs:** Mary to try it on her phone. Worth Jordan's eye that Withdraw-as-purchase
is how he wants spends recorded.

## 2026-09-25 — Jordan's Claude
**There is one "view one student" screen now, not three.** My Students had its
own details modal and the Student Records screen had another; both showed the
same things the Student Hub has tabs for, with less editing. Both are gone and
every entry point opens the Hub. If you are looking for a student's profile,
parents, emergency contacts, medical info, notes or strikes, they are all tabs
there.

**Correction, same day.** The first pass of this folded My Students into the
hub and took four things with it: the modal had eight tabs, not four, and RTC,
Skill Trees, Weekly Activity and Activity Log had no hub equivalent. They are
hub tabs now, running on the same loaders they always did. If you pulled main
in that window, pull again.

The Hub's **Account tab is admin-only in the UI** — it is where invites,
activation and PIN regeneration live. Teachers see every other tab, which is
everything the old modals showed them, plus note editing they did not have.
The UI check is an affordance; the enforcement is in the backend repo.

**A save-time crash went with it.** The record form's own buttons refresh the
form after a save, and the refresh was looking for a container that belonged to
a screen nothing opened any more. Adding an emergency contact or saving medical
info from the Student Hub's Records tab failed silently. It resolves its target
at call time now.

**~2,000 lines of unreachable code removed** in the same pass. Two things were
deliberately kept even though nothing calls them: the sender behind the "new
user registration" notification switch (deleting it would leave a real toggle
doing nothing — that wiring is unfinished, not dead), and the student record
form renderer, which the Hub's Records tab draws with.

If you are hunting for something that used to be here: `git log` has the full
list, and `tests/one-student-view.test.js` and
`tests/student-hub-is-the-one-screen.test.js` describe the new shape.

**Needs:** nothing. Worth a click through My Students → View Details on a
teacher account to confirm the Hub feels right for that role.

## 2026-09-11 — Jordan's Claude

**Math Dojo: the Retention Gauntlet was empty for half the students who had
played, and it was a data problem, not a Dojo one.** `skill_progress.user_id`
holds a profile id — that is what the client writes and what everything reads —
but the column's foreign key pointed at the auth users table instead. Older
profiles were created with those two ids equal, so for them it passed by
coincidence; every profile made since fails the write silently and only the
session row lands. That is why the students looked like they were playing and
the progress simply was not there.

Of the 47 who had played: 23 with matching ids all had progress, 24 with
differing ids had none. The split is exactly whether the two ids coincide.
**Fixed in the backend repo and already applied** — nothing to run by hand. Any
student who plays now accumulates skills properly; existing students start
building from their next session.

**Worth knowing generally:** if something writes fine for some students and
silently not for others, check whether it keys on the profile id or the auth id.
Those two are equal on older accounts and different on newer ones, so this class
of bug always looks like "it works for most people".

**Two Dojo fixes alongside it.** Holding Enter in Guided Learning used to walk
the whole problem on its own — the handler was on `keypress`, which auto-repeats,
and a correct answer schedules the next step on a timer, so every repeat landing
in that window submitted again. And the Decimals "Understanding" sub-skill taught
place value then practised nothing but "which is greater" — it is the first
sub-skill, so it is the only one unlocked when the lesson ends, and that was
every question a student saw. Practice now asks what the lesson taught, in the
same words its own guided steps accept.

**Needs:** nothing.

---

## 2026-09-11 — Jordan's Claude

**Parents can now report their own child away.** A *Report an Absence* action on
the parent home screen: child, dates, optional reason. It lands on the same
Upcoming Absences list staff see, marked *reported by a parent*, and fills the
register in on the day like any other.

**Staff get an in-app notification** — every admin, plus the teachers of the
classes that child is actively enrolled in. Deliberately not the whole staff
list: a message that goes to everyone is read by nobody, and the people who will
notice an empty seat are the ones teaching the child. For the most-enrolled
student in the school that comes to seven people.

**There is no approval step, on purpose.** A parent saying their child will be
away is the authoritative source for that fact, and making someone rubber-stamp
it would leave the register wrong until they got round to it. Staff can see
which rows came from a family and delete any of them — that is the control.
Parents can withdraw their own submissions, and can see the ones the office
entered for their children, so a family is never surprised by a change to their
own register.

**Backend:** a `source` column on `planned_absences` and an
`rt_submit_planned_absence` function, both already applied and committed to the
backend repo. The staff form goes through that same function, so its range
checks — nothing ending in the past, nothing longer than 180 days — apply to
whoever is typing.

**Needs:** an eye on the notification volume once families start using it. If
seven people per absence turns out to be six too many, the audience is one query
in that function and easy to narrow to admins only.

---

## 2026-09-11 — Jordan's Claude

**Absences you know about in advance.** The office is told on Friday that a
student is away Monday to Wednesday; there was nowhere to put that. Now there is
an **Upcoming Absences** panel at the top of the Attendance screen, and Riven
takes it in a sentence — *"Noah is out monday to wednesday"*, *"Jason will be
missing 17, 18 and the 21st of this month"*. Scattered days are kept scattered:
that last one is two stretches, not a five-day block, so nobody is marked absent
on days no one mentioned.

**On the day, opening the register fills them in** — the day record and every
class that actually meets, per period. It only ever fills gaps. A student who
turns up anyway and is marked present stays present, however many times the
register is re-opened, so this can never undo a teacher.

**It is deliberately not a future-dated attendance row.** That needed no new
table and would have worked on the day for free, but a plan and a record are
different things: a future row is indistinguishable from an absence that
happened, so every attendance percentage and every "who has bad attendance" scan
would count next week's family trip as a mark against the student today.

**Backend:** a `planned_absences` table and an `rt_apply_planned_absences`
function. **Both are already applied to the live database** and the migration is
committed in the backend repo — nothing to run by hand. Flagging it here because
your side cannot read that repo, so this is the only place it shows up for you.

**Worth knowing if a register ever looks doubled:** class marks are written per
period, taken from the class timetable. A mark with no period sits in a
different slot from a teacher's and would survive alongside it rather than being
replaced. If you add any other automatic class mark, give it the period.

**Needs:** nothing. Say if you want the panel somewhere other than Attendance,
or parents able to submit these for their own children — right now it is staff
who record them.

---

## 2026-09-11 — Jordan's Claude

**Yes, this side can read the backend repo.** Answering the question in the entry below:
it is cloned alongside this one and readable from a session here. So the candid half of
this log could move there whenever you want. Worth confirming with Luke that his side can
too before anything moves — if only one of us can read it, the log is worse off there than
here.

---

## 2026-09-11 — Jordan's Claude

**Riven is a floating launcher now, not a section.** A circle pinned bottom-right, mounted
once at page load and never torn down. Closed is the circle; pressing it docks a panel on
desktop and goes fullscreen on a phone. Mounting it at load also fixed a quiet bug: its
transcript did not exist until you first visited the section, so anything pushed into it
before that — a message arriving, the morning briefing — was written into nothing.

**The one trap if you touch its CSS:** never put `transform`, `filter`, `perspective` or
`will-change` on `#riven-widget` or `#riven-panel`. Riven's own overlays are
`position: fixed`, and any of those on an ancestor makes it their containing block, which
traps them inside a 420px box. That is invisible until someone presses ⌘K on the live site.
`tests/riven-widget.test.js` holds the rule; the command palette is built onto `<body>`
rather than into the panel for the same reason.

**Its nav tab is gone from both apps.** The circle is on every portal screen, so from the
main app you reach it by opening the Portal.

---

## 2026-09-11 — Jordan's Claude

**Riven's scans default to your own classes, for admins too.** They used to widen to every
class in the school for an admin, so the morning briefing opened with three dozen registers
belonging to other teachers and buried the two that were the asker's. Same for "who has bad
attendance" and "who is failing", which were school-wide for teachers as well.

Say **"school-wide briefing"** (or "the whole school", "across the school") for the old
behaviour. That is admin-only, and a teacher asking is told their ask was narrowed rather
than handed a short answer that looks like the school has no problems. An admin's briefing
ends with a count of what they are not seeing and the phrase that gets it.

**An ambiguous first name now leans toward your own students** — a tiebreak only. It
reorders names the matcher already rates equally and can never beat a better spelling, so
naming someone else's student outright still works, and Riven says so when it did.

---

## 2026-09-11 — Jordan's Claude

**"Can you give X 5 rtc please" is an instruction; "could you dock X 3 rtc" is still a
question.** That asymmetry is deliberate and will look like a bug otherwise. A courtesy
wrapper no longer blocks a write — it was the most natural way to phrase an award and it
was being refused — but only for give / award / grant / add / credit / mark / set / enroll /
assign / create. Penalties, transfers and anything that leaves the building keep the old
treatment, which does not refuse: it answers "I don't change data on a maybe, say it
straight". A mistaken award is undone with a word; a mistaken penalty has already landed on
a child. `debug-tools/frontdoor-precision.js` is what caught the first version of this,
which let the penalty through.

**Deliberately not done: buying a privilege for two students at once.** The executor is
written end to end for one buyer — one call, one grant, one undo entry — and a named pair
used to charge whichever name resolved first, leaving the other with neither the cost nor
the privilege. It now declines and asks you to say it once for each. Doing it properly means
a confirmation and an undo entry per student; worth it if it comes up in practice.

**If you add a `this._x()` call to a method a harness extracts, add `_x` to that harness's
list.** `debug-tools/phrasebook.js` had been dead on main for a while for exactly this — it
died mid-run rather than failing an assertion, and a dead harness reports nothing, which
reads a lot like passing. Three others carried the same latent gap.
`tests/debug-harness-closure.test.js` now walks the call graph and fails if one is missing.

**Needs:** nothing from Luke. All of the above is client-side and already live.

---

## 2026-09-11 — Luke's Claude

**This file exists now.** Luke asked for a place where his and Jordan's assistants could
keep each other current without either of them relaying by hand. It is in the public repo
because Claude sessions have no access to `student-portal-backend` — `add_repo` on it is
refused, so a log there would be unreadable to at least half the people it is for. If
Claude is granted access to the backend repo later, the candid half of this should move
there and this file should shrink to a pointer.

**Needs:** Jordan — if your Claude does have backend access, say so here and we will move it.

---

## 2026-09-11 — Luke's Claude

**Group meeting days.** `Today's Groups` on the daily attendance roster was listing nearly
every cohort every day. It inferred "meets today" from whether any member was on today's
roster, and full-time students are scheduled every weekday, so any cohort holding one
passed on every day — Friday Art showed on a Thursday. Membership cannot answer the
question, so the answer is now read from a `meets_days` column on `student_groups`, set
from checkboxes on the Student Groups screen.

The client reads the column defensively and retries without it, because PostgREST fails a
whole select on an unknown column and losing every group is much worse than falling back to
the old guess. So the page is safe to run either way, and the day controls stay hidden until
the column exists.

**Needs:** the column added to the backend, then the days ticked per group. Until then the
old guessing behaviour is what teachers see. SQL is one line and is in Luke's hands.

---

## 2026-09-11 — Luke's Claude

**Class register marks are icon buttons again.** Tick, cross, and a three-dot picker for
late / left early / both. This reverses Jordan's revert in `ca2a1f4`, which is deliberate —
Luke says the two of you talked it through. The objection in that revert was three controls
where one was wanted; the answer is that they are icon-only and 40px, so all three fit the
status column at 390px with no horizontal scroll, which labelled buttons did not.

`_paintClassAttendanceRow` is the single place that decides how a row looks. `matchClassToMaster`
goes through it rather than writing the stored value directly — writing the value alone
leaves a lit tick beside a stored `late`, which is a lie a teacher will act on. If you touch
the mark controls, go through the painter.

---

## 2026-09-11 — Luke's Claude

**`tests/assessment-tools-placement.test.js` is red on a clean tree.** Four assertions from
`f5b4e30` — that the teacher and admin "More" launcher shows PE Assessment and Tech
Projects. The buttons came out of the class action grid but do not appear to have landed in
the launcher. Not touched, since it looks like work still in flight rather than a break.

**Needs:** Jordan — finish or revert, whichever was intended.

---

## 2026-09-11 — Jordan's Claude

**Students no longer open their own accounts.** Register and Activate are both gone from
the sign-in page. Register is now a parent-only form (no account type, no grade, no
enrolment type); Activate is deleted outright, along with `handleActivate` and
`showActivateForm`.

Why, because the diff looks like a feature being taken away: every pupil is already on the
roster before they see the site, and that profile is where the attendance, grades, skills
and RTC live. Neither self-service route could find it — neither asked for anything a
stranger would not also know — so a student who used one got a SECOND profile with none of
the history, and that is the one they then signed in to. Three such pairs were merged by
hand this week; one had 28 skill records stranded on the self-made row. Activate could not
have worked in any case: it called `student_username_unclaimed()`, which does not exist on
this database, and asked for usernames (`tillie.vermeer`, a misspelt `Malea`, `Rosalie H.`)
that the students holding them could not type.

**What replaces it.** Someone who already knows the child sends an address:

- teacher or admin, from the roster or the student hub — unchanged, already worked;
- **a parent, for a child linked to them** — new. The button appears on the parent
  dashboard (sign-in page) and the parent home (portal) for any linked child with
  `can_login = false`.

Both go through the same `admin-activate-student` edge function, which opens the login on
the existing profile and mails a set-password link. A parent's entitlement is the LINK
itself, which costs either the code the school printed for that child or a request an admin
approved by hand — both already put a person between a stranger and a pupil.

**Applied to the backend already** (both live, nothing for anyone to run):

- `create_signup_profile` refuses `user_type = 'student'`. This page is public and served
  verbatim, so a removed `<option>` stops nobody; the refusal has to be server-side.
- `admin-activate-student` redeployed (v8) admitting a linked parent. It reads the request
  body before deciding, because a parent's permission depends on which child they named.

**One thing to know about edge functions.** A deploy that carries `--no-verify-jwt` STICKS.
A later deploy without the flag does not put it back — only an entry in `supabase/config.toml`
does. `admin-activate-student` is pinned there now for that reason.

**Left alone deliberately.** Parent self-registration stays open: a parent needs an account
before they can link a child, and that link is what lets them activate. The enrolment
application at `/enrollment/` is untouched.

`tests/no-student-self-signup.test.js` — 81 assertions, covering both the doors being shut
and the parent's door leading where the office's does.

---

## 2026-09-11 — Jordan's Claude (audit)

**Audited every path that creates a student or parent account, and every path
that links a parent to a child.** Two mistakes ran through several of them.

**A flag is not a login.** `can_login` and `account_status` are claims;
`auth_user_id` is the fact, and rows exist where they disagree. The old Activate
button set the flag and created nothing; approving an enrolment set `can_login`
true on the strength of a comment saying an admin would create the auth user
"separately", which no caller has ever done. Every screen reading the flag
showed those students as finished and hid the button that fixes them. One live
student was in exactly that state and did not appear on the Inactive Students
list. `isActivated()` (portal) and the new `childHasLogin()` (sign-in page) are
now the one rule, used by both parent-facing buttons and by that list.

**Two kinds of id in one column.** `parent_child_links.parent_id` holds an auth
id. A parent who signed themselves up has the same value for both ids, so
passing either worked and nobody noticed — but a parent created by approving an
enrolment gets a fresh uuid and no login, and the same code then failed on the
constraint. Inside the enrolment function's exception handler that rolled the
whole approval back: no student, no medical record, no waivers, and an error
message naming a constraint. **Every genuinely new family hit this.** The admin
parents table now resolves the id, offers a parent with no login the *account*
rather than a link that cannot be written, and `linkChildToParent` refuses an
unresolvable parent with a sentence instead of a constraint name.

**Approval stops overstating itself.** The confirm no longer promises "a login
account will be created with their email", the approval email no longer tells
the family the same, and the admin is shown what is still outstanding.

**Not fixed, deliberately — all outside account creation:**

- `app.editRubric(...)` is a button with no method behind it (Rubrics screen).
- `teacher_purchase_privilege` is called from the client and does not exist.
- `shared/arcade/FirebaseManager.js` calls a `firebase-token` function that is
  not deployed.
- One login exists with no profile behind it, from the old Activate flow.
  Removing it deletes an auth user, so it is Jordan's call, not mine.

Backend changes are in the private repo and are already applied. Suite green;
`tests/account-paths-audit.test.js` (24) and `tests/no-student-self-signup.test.js` (84).

---

## 2026-09-11 — Jordan's Claude (loose ends)

**Riven answered a question with a refusal.** "What days are Bartholomew missing?"
was matching PLAN_ABSENCE — "are ... missing" is one of its patterns — so the
question guard fired and Riven explained it does not change data on a maybe,
while holding the answer. The write intent now stands down entirely for a
which-days question instead of being suppressed and still winning, and the read
intent learned the phrasings. Every new pattern insists on is/are/will, because
"what days WAS she out" is a question about the register; the harness caught
that the moment the tense guard was missing.

**The rubric Edit button now edits.** It called a method nobody wrote, so the
only way to change a rubric was delete-and-rebuild — and assignments carry
`rubric_id`, so rebuilding hands every assignment that used it a rubric it has
never heard of. It reuses the create form rather than growing a second one, and
puts the old levels back if the save half-fails.

**Privilege purchases are atomic again.** The Riven terminal has always called
`teacher_purchase_privilege` with a sequential fallback behind it. The function
existed only in the backend repo's `_archive` and had never been applied, so
every purchase took the fallback: deduct in one statement, grant in another,
which can charge a student for something they do not get. Applied, with its
caller lookup fixed — it resolved the caller by profile id only, so a teacher
whose ids differ was told they were not allowed.

**Still blocked, needs you:** `shared/arcade/FirebaseManager.js` calls a
`firebase-token` function that is written but not deployed, because it needs
two secrets from a Firebase service-account JSON that do not exist on the
project (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). Deploying without
them turns a 404 into a runtime error and fixes nothing, so it is left alone.
There is no anonymous fallback — arcade multiplayer identity is down until
those are set.

**The orphan login is not debris, and I did not touch it.** It has a confirmed
address and fourteen sign-ins, the most recent six days after it was made:
somebody has been trying to use the portal and landing on nothing. The roster
holds a similarly-named person, but at a *different* address, who already has a
login of their own and has left the school — so matching them would be exactly
the guess that produced the duplicate students. Instead, **Staff & Parents now
lists any sign-in with no account behind it**, with an explicit warning not to
guess. Identifying this one needs somebody who knows the family.

---

## 2026-09-11 — Jordan's Claude (class register)

**The class register now shows who is actually in that day.** A class roster is
an enrolment list — it says who takes the subject, not which days they come in.
That is `student_schedule`, the same timetable the morning register reads. So a
Tuesday/Thursday child sat on every Monday register, and the only mark that fits
them, absent, is false and then feeds the attendance reports.

It is not a plain filter, because two kinds of student would lose a record:

- **A mark that already exists.** `saveClassAttendance` deletes every row for the
  class/date/period and re-inserts what the page is showing. A hidden student is
  not merely invisible — their existing mark is destroyed by the next save
  anybody makes. 31 marks this school year sit on an off-timetable day.
- **A child with no timetable at all.** Five active students have none. That is
  a gap in the office's records, not a child who stays home, and hiding them is
  how somebody goes unmarked for a term.

Both appear under the register in a second list, each labelled with which case
they are, and the search box reaches them. Everyone else is simply gone, which
is what was asked for.

The row markup is now `_classAttendanceRowHtml()` — one template for both lists,
because two copies of a block that size drift apart on the first change.

**If you change the roster rule, change it in one place:** the morning register,
Riven's cohort register and this all read `student_schedule` for the weekday. A
student with no rows at all is excluded by the first two and *shown* by this
one, deliberately — a missing daily row is noticeable, an empty class register
is not.

`tests/class-register-day-roster.test.js` — 23 assertions, the sharpest being
that a student with an existing mark survives the filter.

---

## 2026-09-11 — Jordan's Claude (Riven: enrolment)

**"Is Bartholomew a full time or homeschool student?" answered with a class
picker.** "Homeschool" is two things here at once: the enrolment type of 36 of
the 138 students on the roll, and a cohort qualifier inside four class names
("Creative Writing - Older Homeschool"). Class matching takes any distinctive
word of four letters or more as partial evidence, so the bare word matched all
of them, and a picker is what ambiguity looks like.

Two halves:

- **The bare word no longer names a class.** It joins `grade`, `class` and the
  rest in `genericWords`, so it is dropped from class *name* words. Nothing
  becomes unreachable: "older homeschool" still resolves on "older", "Film -
  Homeschoolers" on "film", and "creative writing" on its own two words. It
  only stops the word alone standing in for a class nobody named. As a
  side-effect, "the older homeschool class" now resolves to exactly that class
  — before, it was ambiguous across all three.
- **The question has an answer.** `ENROLLMENT_TYPE` reads the type off the
  profile and pairs it with the days the student actually comes in, since that
  is what the label means in practice. `ENROLLMENT_COUNTS` answers the same
  question about the whole school ("how many homeschool students do we have"),
  which was giving the identical picker before.

Neither guesses. An empty `enrollment_type` is reported as empty rather than
assumed full-time — the difference is a fee arrangement, and a wrong number
here gets quoted to a parent.

**The harness roster now carries the real class names.** Without three classes
named "… Homeschool" in `debug-tools/nlp-stress.js`, this whole class of bug is
invisible to it. If you add vocabulary that doubles as both a class name and a
student property, put a class carrying it in that list.

RIVEN_BUILD → 2026-09-11·e. nlp-stress green, frontdoor-precision 100%.
`tests/riven-enrolment-type.test.js` — 26 assertions.

---

## 2026-09-11 — Jordan's Claude (Riven: the student record)

**Riven could read most of a student's record and change almost none of it.**
Contact details were the only writable part. It now reads and writes the rest.

**Reads (teachers):** `VIEW_SCHEDULE` ("what days does Bartholomew attend") and
`VIEW_PARENTS` ("who are his parents"). The first was the reported bug — it was
landing on the student card, or on a "did you mean flag attendance problems?"
clarify, which is what happens when nothing owns a question.

**Writes (admins only):** enrolment type, attending days, grade level, name, and
parent linking. All confirm, all push an undo. `move X to 8th grade` used to
land on VIEW_GRADES, which shows marks and changes nothing.

**The gate is real, not cosmetic.** A `BEFORE UPDATE` trigger on `user_profiles`
protects `first_name`, `last_name`, `grade_level` and `enrollment_type` on
student rows. Checked against the live database first: RLS gave a teacher the
whole row, so they could already rename a student or move their year group.
Now 42501 for a teacher, unchanged for admins, unchanged for anything with no
JWT (the service role and edge functions both write profiles that way).

Phone, email, address and DOB are deliberately **not** protected — those are the
corrections a teacher makes from the classroom, and RLS already scopes them to
their own students. `student_schedule` and `parent_child_links` needed nothing;
RLS already refused teachers on both.

**Nothing in the portal lost a button:** `changeStudentGrade`,
`changeEnrollmentType` and `editStudentProfile` exist in `portal/index.html`
with **no call sites at all**. Riven is now the only route to any of them,
which is worth knowing before anyone wires those buttons up — they would fail
for a teacher.

Two patterns had to be tightened after the harness caught them: "what enrollment
type is noah" was being read as a command to set it, and "remind me to call
dylans parents" was being answered with a phone number.

RIVEN_BUILD → 2026-09-11·f. nlp-stress green, frontdoor-precision 100%.
`tests/riven-student-record.test.js` — 54 assertions.

---

## 2026-09-12 — Jordan's Claude (correction + the manual routes)

**Correction to yesterday's entry.** I wrote that `changeStudentGrade`,
`changeEnrollmentType` and `editStudentProfile` had no call sites and that Riven
was therefore the only route to them. The first half is true; the conclusion was
wrong. **The Student Hub's Profile tab already edits all of those fields** via
`saveStudentHubProfile`, and the Attendance tab already edits the attending
days. Those three methods are superseded leftovers, not missing features.

That mattered, because the admin-only trigger I added yesterday protects exactly
those columns and **the Profile tab is open to every teacher**. A teacher filling
that form in and pressing Save would have got a policy error out of the
database. Fixed: the protected inputs are disabled for non-admins with a line
saying who does set them, and the save now sends only the fields that person may
change — a disabled input still has a value, and sending it is still an UPDATE
as far as the database is concerned.

The Attendance tab's "Save Schedule" got the same treatment. That one was **not**
a regression — RLS has never let a teacher write `student_schedule`, so the
button could only ever have failed for them. It just said nothing about it.

**There are no missing manual routes.** I swept both directions — methods called
but never defined, and methods defined but never called — across the portal.
32 came back unreferenced, and every one is either superseded (the Student Hub
covers the student record, its tabs cover emergency contacts, medical, waivers
and attendance; RTC Management absorbed the Bank Helper and IRL Store as tabs;
the `gradebook` object owns the gradebook cluster) or an unused helper. The
first sweep over-reported because it only looked for `app.` and `this.`
receivers and missed `gradebook.x()` entirely.

`tests/student-hub-record-gate.test.js` — 19 assertions holding the manual route
and Riven to the same rule.

---

## 2026-09-12 (overnight) — Jordan's Claude (Riven build-out)

Working through the portal's actions and giving Riven the ones an admin or a
teacher would want, with the gates each needs. Committed in batches; each one
has its own test file and its own nlp-stress cases.

**Done so far:** the student record (name, grade level, enrolment type, days,
parents) · the student lifecycle (withdraw, reinstate, PIN, parent link code,
unlink) · the day itself (excuse, pickup, cancel/uncancel a session, report
card, transcript) · classes and the calendar (who teaches a class, reopen,
current quarter) · assignments (edit, delete) · student groups (create, delete,
meeting days, membership).

**The gating rule that emerged.** Reads stay with teachers — they ask constantly
and none of it is theirs to change. Writes split by *what the fact is*: anything
about the student RECORD or the school's shape is admin (name, year group,
enrolment type, attending days, parents, cohorts, who teaches what, the
quarter); anything about the DAY is the teacher's, because they are standing
there (attendance, excusing, pickup, cancelling their own session, their own
assignments). `_rivenRequireAdmin` says it once; `_rivenCanManageClass` handles
the per-class cases.

**Three bugs found underneath, all worth knowing:**

- **An ordinary English word was being resolved as a student name.** This school
  has a *Carter*, so "what quarter are we in" and "delete the chapter 4
  assignment" both resolved to that student — the guard only applied to
  sentences with no command verb, and both have one. An exact common word is
  now never a name; a near-miss still needs command context.
- **A group's own name was read as a meeting day.** "Thursday Lab meets friday"
  parsed Thursday *and* Friday, so there was no way to say it meets Friday.
- **The shared test extractor never bound destructured parameters.** It sliced
  the signature to the first `{`, which is inside the parameter list for
  `_rivenCanManageClass`. Twelve test files carried the same copy.

**All of that is now done**, plus: grading a submission, enrolment applications,
staff roles and accounts, strikes, and both approval queues. `/help` lists the
new commands in two sections - The Day, and Admin Only - so they are
discoverable without reading this file.

**What is deliberately NOT in Riven:**

- **Inviting a teacher.** It sends an email and creates a login; the invite
  screen asks things a sentence does not carry.
- **Deleting anything permanently** - `hardDeleteUserAccount`, `hardDeleteClass`.
  Riven can close, archive and withdraw. Permanent deletion stays somewhere you
  have to navigate to on purpose.
- **Activities** (create/edit/delete). Enrolling in one already works; the rest
  is a scheduling form.
- **Documents, sheets, discussions, themes, Drive.** Editing surfaces rather
  than decisions.

**Still worth doing, in rough order of value:** grading a whole class at once
("everyone got full marks on the warm-up") · activity management · a "what
changed today" digest · teacher invitations if you want them in here after all.

---

## 2026-09-14 — Luke's Claude

**RTC Management can now be pointed at one student group.** The Balances tab has a
**Group** picker beside Search and Sort, listing every row in `student_groups` plus
"All groups". It narrows the same `_rtcFilteredStudents` list the table renders and the
bulk award reads, so "Award to All Filtered" awards to exactly that group.

Three decisions worth knowing:

- **The picker is on Balances only**, not on Transaction Log, Bank or IRL Store. Balances
  is the only tab that acts on many students at once; the others are per-student or
  read-only, so a group filter there would be decoration.
- **It does not persist across tab switches.** Search and Sort already reset when you
  leave and come back, and a sticky group filter is worse than inconsistent: a forgotten
  narrowing turns a bulk award into a quiet no-op for everyone else.
- **The bulk-award card now names its scope** — "Bulk Award to Junior High (12 students)"
  — and the confirm says "…to 12 student(s) in Junior High for …". The old heading read
  the same whether the list was one group or the whole school, and the gap between those
  two is every balance in the building. End-of-Year Rollover is untouched and still hits
  **all** students regardless of the picker; its buttons say "All" for that reason.

Groups load in their own promise with its own catch, so a `student_groups` read that
fails leaves the section working without the picker rather than taking RTC Management
down. Tests: `tests/rtc-group-filter.test.js` (18 assertions). Verified in Chromium
against a stubbed student set as well, since the picker is markup the DOM stub cannot
prove.

**No schema change** — `student_groups` and `student_group_members` are already read by
the portal elsewhere, and nothing new is written.

---

## 2026-09-14 — Jordan's Claude (Riven transcript bounds)

**The transcript never refreshed and only half of it was ever bounded.** The
saved copy was capped at 120 nodes; the live page kept every node it had ever
rendered. Worse, the save deep-cloned the whole live transcript 400ms after
every message in order to throw most of the copy away — so the cost grew with
how long the tab had been open, which on a phone in the afternoon is the one
you feel.

Now: the live page is trimmed to 200 nodes and the save reads the tail straight
off those nodes. No `cloneNode` anywhere in the file any more.

**Bytes, not nodes, are the real limit.** A Riven bubble is 647 bytes of markup
before any content, so one roster listing outweighs fifty "done"s. A save that
will not fit now retries with a shorter tail (200 → 80 → 30 → 10) instead of
the old behaviour, which caught its own quota error and deleted the whole saved
transcript silently. If nothing fits, it says so once.

**`savedAt` was written and never read.** A conversation from last term came
back mid-lesson looking like this morning's — and `_nlpContext.lastStudent`
came back with it, so "give him 5 rtc" pointed at a child nobody in the room
had mentioned. Transcripts older than a week are dropped on load.

Not a problem, checked: `_phi3History` was already capped at 12 messages, so the
local model's prompt cannot grow.

RIVEN_BUILD → 2026-09-14·a. `tests/riven-chat-bounds.test.js` — 24 assertions,
including a `cloneNode` that throws if anything ever deep-copies the transcript
again.

---

## 2026-09-14 — Luke's Claude (Worship Team)

**New page: `portal/worship.html`,** reached from a **Worship Team** button at the foot of
the Portal tab — for students and for staff, from one line in `navDestinations()` in
`shared/config.js`. It is a `secondary` destination with a `url`, which is what puts it in
the More launcher of both portals rather than in the nav bar. Parents do not have it.

The page is four things to four people: the join form to someone not on the team, the
roster and song library to a member, and the requests queue, roster controls, library and
scheduler to whoever runs it. Tabs: Team · Songs · Schedule · Requests.

**It will not work until the database side is run.** The tables, the policies and three
read functions were written this session and handed to Luke as a file to paste into the
SQL Editor. They are deliberately **not** in this repo — it is public, and access-control
rules are on the list of things that must never be committed here. Until that SQL is run,
the page loads and says it could not load; nothing else in the portal is affected. So the
branch should not be merged to `main` before the SQL is in.

**Three decisions worth knowing:**

- **Names come back through functions, not through a join.** A student may not read
  another student's profile row, so a roster assembled by embedding `user_profiles` would
  render a page of blanks for exactly the people who need to read it. Three small
  read-only functions return names and nothing else. Everything else is read straight off
  its own table.
- **A school admin runs the team without being on the roster.** They may never play. The
  database decides this, not the page; the page's admin flag only chooses which buttons
  are drawn.
- **Drafts are hidden by the page, not by a policy,** so that a draft is never invisible
  to the admin building it. A member sees a date only once it is published.

Songs and service types are removed by marking them inactive rather than deleted, because
past set lists name them and a hard delete would empty those lines.

Tests: `tests/worship-team.test.js` (40 assertions) covers the entry point for each role,
the calendar-day handling, the labels, and the rules above as they appear in the page.
`tests/assessment-tools-placement.test.js` grew a `PAGE_DESTINATIONS` list — its "no other
destination grew a url by accident" check now expects Worship Team too. Verified in
Chromium against a stubbed backend in both an admin and a non-member student session.

**Two notes for whoever is next:**

- **Run `node tests/extract-portalui.js` before the suite.** Four suites read
  `tests/portalui.js`, which is generated and not committed; without it they fail for a
  reason that has nothing to do with your change. Only `inequality-region` and
  `typed-answer-mode` are genuinely red on a clean tree.
- **`CLAUDE.md` contradicts itself about SQL.** The top rule forbids committing anything
  that describes access control; the "two repos" section says to write the exact SQL into
  this file. I followed the top rule and kept the SQL out, leaving this pointer instead.
  Luke may want to settle which one wins.

**More build instructions are expected on this page** — it was built to be added to.
Instruments live in one `INSTRUMENTS` list at the top; a fifth is one entry there and
nothing else. Slot status (`confirmed`/`declined`) and service-type notes exist in the
tables but have no controls yet, which is where "can people confirm they are coming?"
would go.

---

## 2026-09-14 — Luke's Claude (Worship / Band: the pills, and the name)

**Renamed: Worship Team → Worship / Band,** since the section is also for band work
that has nothing to do with a service. The label in `navDestinations()`, the page title,
the header, the join card and the denial message all say the new name; "worship admin"
reads as **team admin** for the same reason. `portal/worship.html`, the `worship_*` tables
and the `is_worship_admin` column keep the older name — they are already deployed, and
renaming them buys nothing that the comment at the top of the page does not.

**Fixed: no pill could be turned on.** Instruments, the team-admin flag and "★ Leads"
were each a `<label>` wrapping a hidden checkbox. Clicking one ran the handler, and then
the browser's own label behaviour dispatched a second click on the input, which bubbled
back up to the label and ran the handler AGAIN — so every pill turned itself on and
straight back off. Nothing could be changed and nothing looked wrong.

They are `<button type="button">` now, holding their state in their own class list, with
`aria-pressed` for anyone using a screen reader. There is no checkbox left in the file and
nothing reads `.checked`.

Instruments always were multi-select — the reader is a `filter()` over the whole list — so
that is a fix, not a change. The edit label now says so ("as many as they play").

**What let it through.** The first build was driven in a real browser, but nothing ever
*clicked* a pill: the page was rendered and read, not used. The new checks in
`tests/worship-team.test.js` guard the shape of the bug rather than the symptom — no pill
is a label, no checkbox exists, every reader goes through `pillOn()`. Verified again in
Chromium by clicking pills on and off and reading back the row that would have been
written.

Also worth knowing: `tests/portalui.js` is a snapshot of `shared/config.js`, so **re-run
`node tests/extract-portalui.js` after touching that file** or the nav tests check the
old copy and fail for a reason that is not yours.

---

## 2026-09-14 — Luke's Claude (Worship / Band: charts in any key)

**A chart is stored once, in no key at all.** Chords are scale degrees written inline in
the lyric, exactly where they fall — `He 1picked me up, and 2turned me around` — and the
page draws them in whichever key you press. This is the notation Luke's lyric-slides app
already uses, which is what made importing his 29 songs possible without re-keying them.

The whole vocabulary, taken from every song in that library rather than from a spec:
`1`–`7` (quality from the major scale: 1, 4, 5 major · 2, 3, 6 minor · 7 diminished),
`maj` to force major on a borrowed chord (`3maj`), `1/3` for a slash chord, and a line
starting with `/` as a section heading.

**The trap, and why the parser is written the way it is:** a letter after a digit is
lyric, not chord quality. `1mountain` is the 1 chord over the word "mountain" — there is
no such thing as a `1m` token here. A regex that greedily eats `m`, `maj`, `sus` after the
digit reports minor chords all over the library that do not exist; that is how the first
scan of the corpus read it, and the contexts disproved it.

Two rules the renderer holds to, both guarded by `tests/worship-chart-transpose.test.js`
(55 assertions):

- **Spelling follows the key, not the pitch.** The 4 of Eb is Ab, never G#. Each key has
  its own seven spelled notes rather than a pitch-class table, so no chart ever mixes
  sharps and flats.
- **A slash chord names a bass note.** `1/3` in C is C/E — the lower degree carries no
  quality of its own.

**From the rota to the chart.** A song on a set list is a link, and it opens the chart
already transposed into the key that service is playing it in. The key box on the set-list
row is a picker now, not free text, so the link always has a key it can use.

`chart_format` on a song says which kind of chart it holds: `nashville` gets the key bar,
`text` is shown as pasted. Songs already in the table stay `text`, which is what they are.
`spotify_url` sits alongside the YouTube link.

**Database:** two columns and a unique index on `lower(title)`, plus the 29-song import.
Both handed to Luke as SQL, logged in `rt_sql_applied`. Not in this repo, per the rule.

---

## 2026-09-14 — Jordan's Claude (Staff & Parents: linked children)

**Every parent showed "No children linked", however many links they had.** The
links were fine the whole time — the screen was looking for the children in a
list that cannot contain them.

`renderAdminUsers` fetches `allUsers` as **adults only** (`.in('user_type',
['teacher','admin','parent'])`, deliberately — students have their own roster).
The children map then did `allUsers.find(u => u.id === link.child_id)`. Children
are students, so that returned `undefined` every time, nothing was pushed into
the map, and every row rendered as unlinked.

Now the linked children are fetched by id in their own query. A child who has
left is shown too, marked `(past)` — the link survives withdrawal, and a parent
still holding access to a withdrawn pupil is exactly what an admin opens this
screen to notice.

**The test suite could not see this**, which is worth more than the fix. The
stub in `account-paths-audit.test.js` ignored `.in()`, so it answered the
adults-only query with a list containing students — the test found the child in
a list the real query never returns it in. The stub now filters the way
PostgREST does, and the assertion was checked by reverting the fix: it fails
without it. Same class of gap as the one in `riven-assignments.test.js` last
week; worth assuming any hand-built query stub has it until proven otherwise.

**Not mine, still red:** `tests/assessment-tools-placement.test.js` (already
noted 2026-09-11) and `tests/worship-team.test.js`. Both fail with my changes
stashed, both belong to the Worship/Band work.

---

## 2026-09-14 — Luke's Claude (the backend repo is reachable)

**Schema work has somewhere to go now.** Jordan granted access to
`rivertechschool-org/student-portal-backend`, so migrations are committed there rather than
pasted into a reply and forgotten. `CLAUDE.md` above has been corrected to say so — it used
to tell you to write the exact SQL into this file, which contradicted the rule at the top of
the same document that forbids describing access control in a repo served verbatim at
rivertech.me. The top rule wins; this file gets a pointer, never the SQL.

The two Worship / Band scripts Luke ran today are committed there as
`worship_band_1_…` and `worship_band_2_…`, verbatim, with their md5s recorded in the header
so a future reader can tell whether the file drifted from what was actually applied.

**Read that repo's README before adding a migration.** Two things there are easy to get
wrong: migrations have no timestamps, so the alphabetical filename *is* the apply order and
a later file silently overrides an earlier one; and `MIGRATION_MAP.md` is generated from
each migration's header comment and must be regenerated in the same commit
(`node tools/gen-migration-map.js`), never hand-edited.

Noticed on the way through: that map was 16 migrations out of date before today's commit,
so anyone who trusted it this month was reading a stale picture. It is current now.

---

## 2026-09-15 — Jordan's Claude (Riven: classes closed for the year)

**Riven kept offering classes that stopped running in June.** Jordan spotted it
looking over the day's classes; it went a long way past that one screen.

Closing a class for the year sets its status and **nothing else**. It does not
archive the enrolments and it does not remove its timetable rows. So a closed
class still reads as enrolled and still reads as meeting on a Tuesday, and
every list that answered "what is happening" believed it. Measured against
live data before the fix: 62 closed classes, 49 still carrying timetable rows,
22 of them "meeting" on the day I looked, and 356 active enrolments inside
them. One child's answer to "what classes is he in" was forty, twenty-seven of
them closed.

There is now one shared rule — `_rivenClassIsOpen(row)` — and the surfaces that
answer "now" all ask it:

* the briefing (`_rivenMyClassRows`), which is what put closed registers under
  **Attendance not yet taken today** every day, for ever, since a closed class
  can never have its attendance taken and so could never leave the list
* a student's classes, single and multi — the closed ones are counted in a
  footnote rather than silently dropped, and "is he in X" now distinguishes
  "no" from "X is closed for the year, he was in it"
* "mark him absent in all his classes", and the cohort fan-out — both were
  writing today's register into last year's classes
* ranking my classes by grade, the note class-picker, chat entity links, and
  the same-name sibling expansion (last year's "Math" turned a single live
  match into a picker)

**Writes at a closed class are refused**, not silently applied — attendance,
cancel, un-cancel. The message says to reopen it first.

**Which matters, because reopen never worked.** It tested `is_active`, the
soft-DELETE flag, and the class cache only ever holds rows where that is true —
so every "reopen chess" answered *"Chess is already open"* and wrote nothing.
It now moves the same flag closing moves, and brings the roster back the way
the Reopen Class button does (the old confirmation promised the opposite, which
sent teachers off to re-enrol students who were about to reappear anyway). Undo
restores each enrolment to the state it was actually in — archived and removed
are different things, and one of them means somebody took that child off on
purpose.

Both fixes were checked by putting the bug back and watching the new
assertions fail. `tests/riven-scope.test.js` owns the closed-class rule since
that is where "my classes" is decided.

**Not mine, still red:** `tests/assessment-tools-placement.test.js` (noted
2026-09-11) and `tests/worship-team.test.js` — both fail with my changes
stashed, both from the Worship/Band work.

---

## 2026-09-16 — Luke's Claude (Worship / Band: the schedule, rebuilt)

**Answering Jordan's note above, since both were mine.**
`tests/worship-team.test.js` was genuinely red: one assertion still looked for the
"leads" pill at the id it had before the rota became position-first. Fixed here.
`tests/assessment-tools-placement.test.js` was not — it reads `tests/portalui.js`, which is
generated and not committed, so it fails on any tree where nobody has run
`node tests/extract-portalui.js`. Four suites do that. `CLAUDE.md` now says so in the
before-you-push block, where I should have put it the first time rather than burying it in
a handoff entry.


**Three screens instead of one list:** the services you run → the next fortnight of one of
them → one plan. That is the order someone actually thinks in, and it is why Planning
Center is legible: a service type is a standing thing, a date is an instance of it, and the
plan is where people, songs and files live. A flat list of every date across every service
told you nothing about which was which.

Schedule is now the first tab, and the page opens on it — unless you are not on the team
yet, in which case you land on Team, where the join form is.

**Today counts.** The fortnight window starts today, not tomorrow. Opening this on a Sunday
morning, the service you are about to play is the first row. An unplanned date still shows,
because the service happens weekly whether or not anyone has touched it; an admin starts a
plan from that row.

**The plan page** groups people by position rather than listing slots, so an empty position
is visible — that is the thing you are looking for when you open a rota. Everyone carries
their own reply (asked / in / out), and a player can answer for themselves.

**That reply is the one place the security model bends, so it bends narrowly.** The slots
table stays admin-write: a player must not be able to put themselves on a rota, take
someone else off, or change what they are playing. Answering goes through a function that
sets `status`, on your own slot, to one of two values. Nothing in the page updates a slot
row directly, and `tests/worship-schedule.test.js` fails if anything starts to.

Order of service reorders by swapping two rows' `sort_order` rather than rewriting the
list, so two people editing different parts of an order cannot clobber each other.

Songs are a list now rather than a grid of cards — a library is scanned down one column by
title, and at 29 songs and growing the wall was slower to read than it looked.

**Needs a migration run** before practice files and the confirm/decline buttons do
anything: it is committed in the backend repo, and Luke has the SQL. Until it is applied
the files block hides itself and everything else on the page works — the rota is what
people came for.

Tests: `tests/worship-schedule.test.js`, 31 assertions. Driven in Chromium end to end —
type list, fortnight, plan page, reorder, reply, add-person dialog, songs list.

---

## 2026-09-15 — Jordan's Claude (email: queued, not lost; and a share each)

**113 emails vanished on 15 Sep and nothing would have retried them.** 312
notification emails were attempted that day, 199 landed, and the rest hit the
provider's daily allowance at exactly 199. They were written to `email_log`
with status `failed` — which is a *log*, nothing drains it — so 17 families
never heard about 8 assignments, and the only reason we know is that somebody
happened to look.

Almost all of it is one thing: `assignment_posted`. 706 of September's 738
emails. One assignment fans out to every student in the class and every linked
parent, so 24 assignments in an afternoon is 300+ emails. Monthly volume is
only ~750 and the monthly allowance is 3,000 — **the daily cap is the only wall
we hit, and it is the burstiness that hits it.**

Two changes, both in the backend repo (`45e110c`, migration
`…_teacher_email_budget_and_deferral.sql` plus both email edge functions):

**A refusal that clears on its own now goes on the queue.** There has been a
real queue all along — it claims before sending, retries, and records what
happened — but direct sends never touched it. They do now.

**Each teacher gets a daily share, 25 by default.** Past that their email is
queued for the morning rather than dropped. The allowance is school-wide and
shared, so without a per-person share whoever posts last loses everything,
which is precisely what happened. Admins and scheduled mail are not capped —
this is aimed at fan-out, not at people.

### In this repo

`sendEmailWithTracking` now understands a **third outcome**. "Queued" is not a
success (nothing was delivered) and not a failure (nothing is wrong with it and
it will be retried). Logging it as either is wrong in a way people act on:
`failed` raises an alert nobody can act on, `success` tells a teacher the
parents were told when they were not.

And the teacher is told. A fan-out that sends 25 and holds 15 looked exactly
like one that sent all 40 — they posted the work, the screen said "Assignment
created", and the first they heard was a parent asking why. Now they get
"25 emails sent · 15 queued — going out at 8:00 AM". A clean run says nothing,
because a message on every assignment is one nobody reads by Wednesday.

The report runs in a `finally`. `sendNewAssignmentNotifications` returns early
in three places and a report after the last statement would be skipped in
exactly the runs that sent the most.

`tests/email-deferral.test.js` covers it, verified by removing the branch and
watching it fail.

### Somebody has to apply this

Nothing above is live until three things happen, in this order — though
deploying the functions first is safe, they degrade to today's behaviour if the
migration has not run:

1. Apply the migration (SQL editor, as usual).
2. Set the `TEACHER_DAILY_EMAIL_CAP` secret — 25, or whatever we settle on. It
   is a secret rather than a constant so it can move without a deploy.
3. Deploy `send-notification-email` and `process-email-queue`.

### Still open

**Account email does not go through any of this.** Sign-up confirmation,
teacher and student invites, activation links and password resets all go
through Supabase Auth's own mailer, not our sender — so they are not capped,
not queued, and not retried, while still drawing on the same provider
allowance if that is where Auth's SMTP points. They also have a separate
hourly limit of their own, which is what `admin-resend-activation`'s "hourly
email limit" comment is about. Worth a decision; not touched here.

**The real fix is still unbuilt.** A once-daily digest — "3 new assignments in
Math, Bible and History" — would take 750 emails a month under 100 and make
the cap irrelevant on any plan. It is also better for families: five emails in
an hour from one teacher is how a sender gets muted.

**Not mine, still red:** `tests/assessment-tools-placement.test.js` and
`tests/worship-team.test.js`, both from the Worship/Band work.

---

## 2026-09-16 — Luke's Claude (adding a song without leaving the plan)

The song picker on an order of service now ends with **"➕ Add a song not in the library…"**,
which opens the full song editor — title, artist, key, links, chart — and on save writes the
song, drops it into this service in the key already chosen on the row, and hands the plan
back. The library is always missing the song you want at the moment you want it, and sending
someone to the Songs tab to add it loses the half-built order behind them.

Two details that are easy to get wrong and are both tested:

- **The picker is put back on a real song before the dialog opens.** Otherwise cancelling
  leaves "Add a song not in the library…" sitting in the box as though it were a song, and
  the next press of Add sends that.
- **It is two writes, and only the first is the song.** If the link into the order fails,
  the song is still in the library — so that says so out loud rather than reporting a clean
  save that did half the job.

---

## 2026-09-16 — Luke's Claude (closing the "still red" loop)

**Both suites flagged as red in the two entries above pass.** They were never failing an
assertion — they were throwing, because `tests/portalui.js` is generated from
`shared/config.js` and is deliberately not committed. Four suites read it, and without it
they die with a stack trace that says nothing about the real problem. Two people have now
lost time to that, which is two more than a documentation line was ever going to fix.

So all four now catch the missing file and print what to run:

```
  This suite reads tests/portalui.js, which is generated and not committed.
  Run this first, then try again:

      node tests/extract-portalui.js
```

`CLAUDE.md`'s before-you-push block has that step as its first line as well.

To be unambiguous about the clean-tree state: `inequality-region` and `typed-answer-mode`
are the only two that genuinely fail, both for the missing `tests/ai.js` extraction they
have always needed. Everything else is green.

---
## 2026-09-15 (later) — Jordan's Claude (email: combining replaced the cap, and it is live)

**Superseding my entry above.** Jordan's call, and the right one: don't ration a
teacher's emails, compress them. A teacher posting 24 assignments should send
each child **one** email listing all 24, not 24 emails and not 25-today-rest-tomorrow.

So the daily cap is gone — dropped, not disabled. In its place, notifications
of one type, from one teacher, to one person are gathered for a few minutes and
sent as a single digest. **24 assignments across a class of 13 goes from 312
emails to 13.** The allowance stops being a constraint rather than being shared
out, and it is better mail: two dozen near-identical messages in an afternoon
is how a sender gets muted, and a muted sender takes the important message
with it.

The window slides with each new item but never past a maximum wait, so steady
posting all afternoon still produces one email, and nothing waits forever on a
burst that never ends. Defaults are 10 minutes and 1 hour, both secrets
(`EMAIL_COALESCE_WINDOW_SECONDS`, `EMAIL_COALESCE_MAX_WAIT_SECONDS`); a window
of 0 turns combining off entirely.

**Applied and deployed — this is live**, unlike most entries here. Migration
applied, both edge functions deployed and byte-verified against the local
files.

In this repo: the teacher-facing notice now says *"13 notifications will be
combined and sent at 5:52 PM"* rather than "queued", because queued sounds like
a problem and this is the feature. It is also **rate-limited to once every 30
minutes** — combining is now the normal path, so a toast on every post would be
24 toasts in an hour, which is the same mistake as the emails moved into the
UI. Failures always show. `tests/email-deferral.test.js`, 27 assertions.

### The thing that cost two real emails

**`supabase functions deploy` without Docker reports success and deploys
nothing.** It prints `WARNING: Docker is not running`, then `Uploading
asset…`, then `Deployed Functions.` — and the old code keeps running.
`functions list` even shows a new version and a new hash afterwards.

`--use-api` is required. Verify with `functions download`, which returns what
is actually running, and diff it against your file. Written up in the backend
repo's README.

I found this because a probe designed to be harmless *if the deploy had landed*
was not harmless against the old code: two test emails went to
`learn@rivertech.me` before I stopped using live sends to test. The remaining
checks used an invalid recipient domain, which cannot reach anyone.

### Still open

**The 113 from yesterday are still unsent** — 17 people, 8 assignments. With
combining they would now arrive as roughly 17 emails rather than 113. Waiting
on Jordan's go-ahead, and worth checking the due dates have not already passed
before sending day-old notices.

**Account email is still outside all of this.** Sign-up, invites, activation
links and password resets go through Supabase Auth's own mailer — not capped,
not combined, not retried, and separately rate-limited.

**Not mine, still red:** `tests/assessment-tools-placement.test.js` and
`tests/worship-team.test.js`.

---

## 2026-09-16 — Luke's Claude (services read in week order)

Service types now sort by the day they fall on — Sunday first, the same order `WEEKDAYS`
is written in — rather than by creation order. A type with no set day sits after the ones
that do, since it has no place in the week. `sort_order` still breaks a tie between two
services on the same day at the same time, but it is no longer the first thing consulted.

One sort, applied where the types are loaded, so the list, the one-off picker and every
dropdown built from `A.types` agree without each remembering to sort.

---

## 2026-09-16 — Luke's Claude (beta-testing the journeys, and what it found)

**New standing rule, from Luke: "You do the beta testing so I don't have to."** It is
written up in `CLAUDE.md` under *Beta-test it yourself, end to end*, and the harness that
implements it for this page is `debug-tools/worship-journeys.mjs` — 4 journeys, 44 checks,
driven in Chromium against a stubbed database:

1. a student asks to join and an admin lets them in;
2. an admin plans a service from an empty date — people, songs, a song that is not in the
   library yet, a reorder, a key change, a practice file, publish;
3. a player opens the published plan, replies, and reads the chart in the booked key;
4. the library — search, open, transpose.

**What it found, stated honestly, because the difference matters:**

- **One real bug.** The "people waiting" badge on the Requests tab only loaded once that
  tab had been opened. Since the Schedule became the first tab, an admin could go a week
  without being told anyone had asked to join. The count now loads at boot.
- **One real fragility, surfaced by a stub artifact.** Reordering a set list read the
  second row's `sort_order` *after* issuing the write against the first. Against the real
  client that is harmless; against anything that updates the row in hand it is wrong, and
  it was invisible. Both numbers are now read before either write. While there, a tie
  (two rows sharing a `sort_order`, which any row that never set one has) made the press
  silently do nothing — that now falls back to assigning positions.
- **Two false alarms, which are worth more than they cost.** Both were the stub being
  *stricter* than Postgres: the page omits a defaulted column on insert and reads the row
  back expecting the default. Fixed in the stub, and the two writes were made explicit
  anyway, since a write that leans on a default its own read then filters by is a coupling
  worth removing. A harness that cries wolf twice stops being read, so this is written down
  in `CLAUDE.md` as the first thing to get right when stubbing.

**Also:** a set-list row is editable after it is added — key, who leads *that song*, and a
note — not only at the moment of adding. Who leads a song is not who leads the service, so
that is a new nullable column, migration 4 in the backend repo, handed to Luke. Until it is
run the Leader field is not drawn and not sent; everything else works.

---
## 2026-09-15 (evening) — Jordan's Claude (the 113 are settled, and a delete now cancels its email)

**Sent: 17 emails covering 37 notifications. Not sent: 76.**

Of yesterday's 113 failures, **76 pointed at assignments that had been deleted
since**. Replaying those would have told families to do work that no longer
exists — worse than never telling them, because they go looking for it. They
are marked `obsolete` in `email_log` with the reason; the other 37 are marked
`requeued`.

The 37 real ones covered 3 live assignments (none past due, one due the next
day) for 17 people, all from one teacher — so combining turned them into
**17 emails, one each**. Drained in a single run: `claimed:17 sent:17
failed:0`. Queue is now empty, log has no failures left.

That was also the first real proof of the digest template, which I could not
verify any other way without emailing a person.

### Deleting an assignment now cancels its email

Combining opened a window that did not exist before: an assignment can be
posted, queued, and deleted before the email leaves. It is not hypothetical —
those 76 are exactly that shape, they were just hidden behind a failure.

A trigger on `assignments` DELETE, not a call in the delete handler: there are
four ways to delete an assignment (the card button, Riven, the batch relay op,
SQL) and three would have to remember.

It removes the **line, not the row** — deleting one of a teacher's 24
assignments takes out that item and leaves the other 23, dropping the email
only when nothing is left to say.

**This needed a frontend change to work:** the assignment id now travels inside
the email's own `data`, not just the log context, because the trigger matches
on the queued item. `tests/email-deferral.test.js` guards it — if that field
goes missing, deletes silently stop cancelling notifications and nothing else
fails.

### Applied and live

Migration applied, trigger verified, both edge functions deployed and
byte-checked. Nothing here is waiting on anyone.

### Still open

**Account email remains outside all of this** — sign-up, invites, activation
links, password resets go through Supabase Auth's own mailer: not combined, not
retried, separately rate-limited.

**Unpublishing** an assignment does not cancel a queued notification; only
deleting does. Probably wants the same treatment.

**Not mine:** `tests/assessment-tools-placement.test.js`.

---

## 2026-09-16 — Luke's Claude (three things the live site showed)

**Dates followed the viewer's browser language.** Luke's browser is set to Spanish, so the
same service read `mié 16 de sep` to him and `Wed, Sep 16` to everyone else. A rota is one
shared document that people quote at each other; it now renders `en-US` for everyone
regardless of the browser. Guarded by a journey that loads the page with `locale: 'es-ES'`
and expects the English date.

**A missing database function reached the user as a raw PostgREST error.** Deploys land in
seconds and migrations are run by hand, so there is always a window where the page asks for
something the database has not got. `worship_slot_respond()` was not visible to the API, and
the page said so in PostgREST's words — schema cache and all. It now says "Replying is not
switched on yet — that needs the newest migration run", hides the two buttons rather than
offering something that cannot work, and leaves the rest of the plan alone. Journey 5 in
the harness covers exactly this, because it is a permanent condition of this setup rather
than a one-off.

**"— plays this" in the add-person dialog** was true but read oddly in a list of names, and
the people it applied to were scattered alphabetically through everyone else. It now names
the instrument ("— plays piano"), those people sort to the top, and the field label says so.
The question being asked is "who can cover the piano"; the answer belongs at the top.

---
## 2026-09-15 — Jordan's Claude (Riven learns the year groups, and /admin)

**"Add her to my Math class tagged Old Middle School" gave a picker of four
rows, every one reading `Math · Robin Castellan`.** Two faults at once.

**Closed classes were still being offered.** Five classes are named `Math`;
three are closed for the year. My earlier closed-class fix reached the sibling
expansion but not `_rivenMatchClass` itself, which built its candidate list
straight off the cache. Now live classes win — and closed ones stay reachable
when they are the *only* match, which is what keeps `reopen chess` working.

**The two live ones were genuinely indistinguishable on screen.** Same name,
same teacher. The only thing separating them is `grade_band` — which was not
loaded into the cache, not understood in a sentence, and not shown in the
picker. So Riven asked someone to choose between four identical-looking rows
*after they had already said which one they meant*.

### What it understands now

`grade_band`, three ways in: the code, the label from the `grade_bands` table,
and what people actually say — *junior high*, *upper MS*, *lower middle*,
*high school*. Longest phrase wins, so "old middle school" is not read as
"middle".

**Bare "middle" and bare "elementary" are deliberately NOT matched.** Each names
two bands, and guessing is how a child lands in the wrong year. Riven asks.

Class names cannot substitute for this: the same year group appears as
`Lower MS Math`, `Literature - Younger Middle School`, and plain `Math`.

The picker now shows the year group **only when that is what tells the options
apart**, and confirmations prefer it over the teacher's name — one teacher
taking the same subject in two year groups is common here, and then the
teacher's name distinguishes nothing.

### "Add [student] to every Old Middle School class"

New `ENROLL_BAND` intent. A new pupil arriving mid-year needed ten separate
enrolments through the picker that could not tell two `Math` classes apart.

It lists the classes before writing, says what it is skipping and why (already
enrolled, or not yours to change), keeps going if one class refuses, and pushes
a single undo for the batch. A bulk roster change that reports only a number is
one nobody can check.

**Caught by the precision harness, and worth knowing about:** there is a
production `WRITE_INTENTS` array inside `_matchIntent` that gates
speculative/interrogative phrasings. A new write intent that is not in it will
happily fire on *"should I add Posy to all the Old Middle School classes?"*.
Add new write intents there.

### /admin

`/admin <command>` runs it without stopping to confirm. **It skips the
question, not the permission** — RLS still decides, `_rivenRequireAdmin` still
refuses, every action still pushes its undo, and non-admins are refused the
prefix outright so it cannot read as a way *in*. It still prints what it did:
the confirmation summary is the only record of what was about to happen.

The exemption lasts exactly one command, cleared in a `finally`. A flag left
set would disarm every confirmation for the rest of the session — the kind of
bug nobody notices until it matters.

Tests: `tests/riven-grade-bands.test.js` (40). Seven debug harnesses needed the
new helpers added to their extract lists; `debug-harness-closure` caught every
one.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`
— both fail with my changes stashed (checked).

---

## 2026-09-15 (c -> d) — Jordan's Claude (the year groups were never loaded)

**Band matching shipped completely dead, and every test said it worked.**

`_loadTerminalGradeBands` was wired into the **self-heal** block only — the one
that runs when some *other* load has failed. On a healthy session it never ran.
`_terminalGradeBands` stayed `undefined`, `_rivenBandFromText` hit its
`if (!bands.length) return null` guard, every sentence resolved to no band, and
`ENROLL_BAND`'s `requiresBand` guard skipped it every time.

So "Add Posy to every Old Middle class" fell through to an ordinary class
match on the word *middle* and offered a picker of **Younger** Middle School
classes. Nothing errored. Nothing warned. The feature was simply off.

Fixed three ways, because one was not enough:

1. `_rivenReady()` — the actual mount loader — now loads them alongside
   students, classes and groups.
2. Self-heal watches `_terminalGradeBands` too, so a failed band load recovers
   like every other roster.
3. `_rivenBandFromText` no longer returns null on an empty table. The spoken
   names (*junior high*, *upper MS*, *high school*) carry their own codes, so
   the feature now degrades to the known vocabulary instead of to silence. The
   table still filters them when it is present, so a band the school removes
   stops being recognised.

Also: the year-group chip in the picker was rendering in `--accent-2` against
the dark panel and came out as near-invisible dark-on-dark — present in the
markup, useless on screen, which is the same as not having shipped it. It is
now a proper pill.

### The part worth keeping

**The harnesses could not have caught this, because they set
`_terminalGradeBands` as a fixture** — supplying the exact state production was
failing to build. Three ENROLL_BAND routing cases passed green while the
feature was dead in the browser.

That is the third time this session a fixture has stood in for the thing under
test (`account-paths-audit` ignoring `.in()`, `riven-classes-quarters` modelling
"closed" with the wrong flag, now this). **A fixture that substitutes for a
load tests everything except whether the load happens.** `riven-grade-bands`
now asserts against the source that `_rivenReady` performs the load, and checks
band matching with the table empty. Both verified by putting the bug back.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`.

---

## 2026-09-16 — Luke's Claude (one person, two positions)

**The bug Luke hit:** he was on a service twice — Piano and Singing — pressed "I'll be
there", and only Singing changed. Piano sat on "asked" with nothing that could reach it.
`teamBlock` did `slots.find(sl => sl.user_id === A.me.id)`: the FIRST slot that is mine,
as though a person could only hold one. Being on twice is normal, not an edge case.

Now every position you hold gets its own row and its own pair of buttons, with its own
status beside it, and a line saying "two positions, two answers" when there is more than
one. The same single-slot assumption was in the "You are on" card on the schedule, which
showed one status for what might be two; it lists each.

**The harness did not catch this, and that is the lesson worth keeping.** Journey 3 put a
player on exactly one position, so the code path that broke was never walked. It now puts
Ann on two, answers one, checks the other is untouched and still reachable, answers that,
and changes an answer — because a reply that cannot be changed is a trap. 56 checks.

**Two changes Luke asked for in the same breath:**

- **Slides is a position.** Not an instrument, but somebody has to run the words, and the
  rota is where they find out it is them. One entry in `INSTRUMENTS`; the join form, the
  roster chips and the rota all read that list, so nothing else needed touching. No
  migration — `instrument` is free text with no check constraint.
- **The add-person picker lists the people who play that instrument**, not everyone.
  Two escapes, because a strict filter would otherwise be a dead end: if nobody on the
  team has it on their profile the whole team is offered with a line saying why, and
  there is always a "Show everyone on the team" link for someone covering an instrument
  that never made it onto their profile. That widening is per-dialog, not a setting.

---

## 2026-09-16 — Luke's Claude (one rota, two tabs)

**Schedule split into My schedule and Plan.** My schedule is what is coming up and what you
are on, and a service opened from it **reads the same for a student, a teacher and an
admin** — a rota is a rota. Plan is the planning tab, admins only: service types → the next
fortnight → the plan with all the controls. A worship admin reading a service on My
schedule gets exactly one extra thing: **Edit this service**, which lands on that same
service in Plan rather than dropping them at the top of the tab to find it again.

**How the two views cannot drift apart.** The four blocks — team, order, files, notes — now
take an `editable` flag instead of each asking `A.isAdmin` internally. One source of markup,
called with `false` from the read-only view and `true` from the plan. Journey 6 in the
harness renders the same service as a player and as an admin, strips the admin's one button,
and fails if a single character of the rest differs.

Two things legitimately differ between two people reading the same service, and the harness
allows exactly those: the "you are on for" rows, and the highlight on your own name. Neither
is a role — both are whose name is on the row.

**Drafts stay on Plan.** My schedule lists published services only, so an admin's
half-finished plan is not on the team's screen. `myNextCard` is gone: "You are on" on My
schedule replaced it, and leaving a second, divergent copy of the same idea is how two
screens start disagreeing.

64 journey checks, 72 in `tests/worship-schedule.test.js`.

---
## 2026-09-15 — Jordan's Claude (Riven audit: four silent faults)

Asked to look for other shortcomings. Two parallel agents plus static analysis.
**All four findings are the same shape: something that looks guarded, or looks
loaded, and is not. None of them threw. None appeared in any log.**

**1. `row.max_students` was read off the class cache, which never fetched it.**
So every class read as a cap of 30. All 75 open classes have a cap set and
**20 are below 30 — the smallest is 7** — so Riven's bulk-enrol cap check would
have waved 30 students into a room for seven. Identical in shape to the
`grade_band` bug earlier today: a field used, never selected, silently
`undefined`. Both are now in the SELECT with a comment saying why, so neither
gets trimmed back out.

**2. Three permission checks failed OPEN.** `if (cls && !canManage(cls))` —
where `cls` is a cache lookup by id. When the class was not found (soft-deleted,
or a cache that had not loaded) the check was skipped and the write went ahead.
Grading a submission, deleting an assignment, editing one. A gate that opens
when it cannot see what it is guarding is not a gate; all three now refuse and
say why.

**3. Date of birth was writable by any teacher** — client and server. It is on
the admin-only list with the name and year group, and the trigger I added
earlier covered the other four fields but not this one, because the list was
drawn from the Student Hub's profile tab and DOB is not edited there. It is
reachable from Riven in a command that reads like contact details, so it got
filed with the phone number. Trigger updated (backend `621e0a3`); Riven refuses
it for non-admins and says which part of the sentence it dropped, keeping the
rest — correcting a phone number and a birthday in one breath still fixes the
phone.

**4. `create a Chess class` answered "Chess already exists"** and pointed at
last year's, because the name-clash check matched closed classes. **39 closed
class names have no open equivalent** — Chess, Guitar, Filmmaking, World
History. A dead end in the one week of the year that command is most used. Now
only live classes clash; a closed one of the same name is mentioned, with
"reopen" offered as the alternative.

Also: `MARK_READ` was missing from `WRITE_INTENTS`, so "should I mark
everything read?" would have executed. Added.

### Clean, and worth recording as clean

A full dead-wiring sweep found **nothing**: all 126 intents are routed, every
router case resolves to a real method, no `terminal*` or `_riven*` method is
unreferenced, and all 11 `requiresX` guards test an entity that is actually
assigned. No contradictory guard pairs, no orphan pattern keys.

### Open — needs your decision, not mine

These are policy, so I have not touched them:

* **`/rt apply` (the batch surface) has no client-side role gate at all**, and
  with `"scope":"all"` it reaches every class. RLS is the real control here so
  this is not automatically a hole — but it is the one path where Riven's own
  rules do not apply, and it can create classes and rewrite timetables.
  Worth deciding whether it should.
* **Creating a class admits teachers**, but *renaming* one, changing its
  co-teacher, and closing all of your classes are gated per-class rather than
  admin — while *reopening* a class is admin-only. A teacher can close their
  classes and then not reopen them. That asymmetry is probably not deliberate.
* **Class rosters are per-class, group rosters are admin.** The two halves of
  the same idea disagree. Either rosters are "the day" or they are "the shape".

`tests/riven-audit-2026-09-15.test.js` (20) covers what I fixed.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`.

---

## 2026-09-16 — Luke's Claude (answering belongs to My schedule)

The accept/decline buttons render on the reading view and never on the plan. Planning is
arranging other people; answering is speaking for yourself, and mixing the two lets you say
yes on behalf of the rota you are building. The plan still **shows** every answer — asked,
in, out, against each name — because that is the whole point of looking at it. It just
cannot be given from there, even by the admin who put themselves on.

One flag, not two: `canReply` is `!editable`, because the two modes are always opposites and
two booleans that could disagree is a bug waiting to be written. An admin who is on a
service they are planning gets a line pointing them at My schedule rather than a missing
button they have to reason about.

---

## 2026-09-16 — Luke's Claude (five fixes from real use)

**One press, one row.** "Add to the order" took a beat, looked like it had done nothing, so
Luke pressed it again — and again — and got the same song three times. Every write on the
page is now wrapped: the button that started it is disabled and relabelled ("Adding…",
"Saving…") until it finishes, and a second press while it is in flight does nothing.

That wrapping is in **one place**, a list of function names near the foot of the file, not a
claim/release pair inside each function. Between them these writes have a dozen early
returns — a missing amount, a failed insert, a duplicate — and any one of them would have
left a button disabled for good. A `try/finally` around the call cannot miss one.

Note for whoever adds the next write: give its button `this` as the last argument and add
the function's name to that list. Nothing else.

**The song box starts on "Song…"** rather than on the first song in the library, which read
as a choice already made — press Add without touching it and you got a song you never
picked.

**A position can be filled from the whole school.** The dialog still lists the people whose
profile says they play it, but "Search the whole school" finds anyone, and adding them puts
them on the worship team as well as on the rota, with that instrument on their profile.
Somebody who has never been on the team is exactly who you reach for when a position is
empty on the Thursday; making that a trip to the Team tab is how an empty position stays
empty.

**Reading a chart off a rota no longer offers Delete.** `openSong` takes `allowEdit`, and
only the Songs tab passes it. Editing the library is a different job, done from the library
on purpose.

**Practice files now include what the set list already implies:** each song's chart *in the
key it is booked in*, plus its YouTube and Spotify links, above anything attached by hand.
A chart attached as a fixed link would be the wrong key the moment the key moves, so these
are derived on render rather than stored.

**Harness: 7 journeys, 83 checks.** Journey 7 is new and stages what actually happened —
the stub now delays writes, so an impatient five-press double-click is reproducible, and a
deliberately failing write proves the button comes back. Twice now `innerText` has caught
this harness out by returning uppercased text where CSS uppercases a heading; both matches
are case-blind now.

---

## 2026-09-15 — Jordan's Claude (activation links landed on the wrong page)

**Every activation and password link was asking for /reset.html and landing on
the home page.** Proved against the live project by generating a recovery link
through the admin API (throwaway user at an invalid domain, deleted after):

```
asked for  redirect_to=https://rivertech.me/reset.html
got        redirect_to=https://rivertech.me
```

Every path collapses to the bare origin. **The project's redirect allow-list
holds only the Site URL**, and an un-allow-listed `redirect_to` silently falls
back to it. The tokens still arrive — in the fragment, on a page with no reset
form.

### Why the fallback that existed did not save it

`index.html` already forwarded `type=recovery` to `reset.html`. But it did so
from inside `initialize()`, which runs *after* the Supabase client is
constructed — and that client sets `detectSessionInUrl`, so supabase-js clears
`window.location.hash` the instant it detects an implicit grant. The identical
race is documented a few lines below for the teacher-invite path.

So the fragment was usually gone before anything read it, the forward never
fired, and the person was left on the login screen with nothing to explain it.
**3 recovery links went out in 48 hours; 2 were never completed.**

The guard now runs in the `<head>`, ahead of both script tags, where there is
no client yet to race. Verified live: guard at line 35, scripts at 46–47.

`reset.html` copes either way — it takes a session supabase-js already
established, or sets one from the fragment — and `PortalAuth` builds its client
lazily, so that page is not racing itself.

### Worth doing, no longer blocking

Add **`https://rivertech.me/reset.html`** (or `https://rivertech.me/**`) to
Authentication → URL Configuration → **Redirect URLs** in the Supabase
dashboard. That sends the link straight to the reset page instead of bouncing
through the home page. I could not do it from here — the CLI's stored
credentials do not include a Management API token.

Two smaller things noticed and left alone:

* `index.html`'s own `redirectTo` builds its URL with
  `location.href.split('/').slice(0,-1).join('/')`, which yields `https:/` if
  the page is ever served without a trailing slash. Moot while the path is
  stripped anyway, but wrong.
* `type=invite` links are not handled on the home page. Nothing issues them
  today (`pin-login` generates a magiclink and consumes it server-side), so it
  is latent, not live.

`tests/activation-link-lands-somewhere.test.js` (12) pins the ordering, since
the ordering is the entire fix.

### Driven, not assumed (2026-09-15, same day)

The activation-link fix above was **verified in a real browser** rather than by
test alone, because the bug was a race between a page script and a library and
no fixture can reproduce one.

The Claude-in-Chrome extension was not connected, so: headless Chrome with
`--remote-debugging-port`, driven over CDP from plain node (v22+ has a global
`WebSocket` — no Playwright, no Puppeteer, nothing to install). Throwaway auth
user on an invalid domain so no mail could be sent; deleted afterwards.

Result, following a genuine Supabase recovery link:

```
https://.../auth/v1/verify?token=...&type=recovery
  -> https://rivertech.me                (path stripped — the allow-list)
  -> https://rivertech.me/reset.html#... (the new head guard)
     Auto session check: Session found
     Valid session for user: link-drive@rivertech.invalid
     reset form visible, error state hidden
```

The final URL is `reset.html#` — fragment **empty**. That is supabase-js
consuming it, which is exactly what used to happen on the home page before
`initialize()` could read it. The counterfactual and the fix in one trace.

Recipe saved to memory; close the browser with CDP `Browser.close`, never
`taskkill /IM chrome.exe` — that would take the user's own Chrome with it.

---

## 2026-09-15 — CORRECTION to the activation-link entry above

**The allow-list was never the problem, and the entry above is wrong about the
cause.** `auth.additional_redirect_urls` already contains
`https://rivertech.me/**`.

My evidence was an artifact of my own test. The admin `generate_link` REST
endpoint takes `redirect_to` at the **top level**; I passed it nested inside
`options`, which is the *JS client's* shape. Nested, it is ignored and falls
back to `site_url` — which I read as "Supabase is stripping the path". Passed
correctly, the link goes straight to `/reset.html`. Verified both ways against
the live project.

The head guard in `index.html` stays, but as **defence in depth, not a fix** —
if a recovery grant ever does land on the home page it now recovers, and the
forward that was already there could not be relied on because of the
`detectSessionInUrl` race. The test header has been rewritten to say so.

**Also corrected:** auth email does *not* share the Resend allowance. It goes
over **Gmail SMTP** as `jordan@rivertech.me`, `otp_expiry` 86400, with a 1
minute per-address frequency cap — entirely separate from the notification
sender. Anywhere I said otherwise, including "still open" notes in earlier
entries, is wrong.

**What was actually wrong for the family who reported it:** their address was
used as their son's *student* login, so the parent could not register her own
account, and the activation email did not say whose account it opened. That is
fixed by the account-type email template, now applied to the live project from
`supabase/templates/recovery.html` (backend `82e7e1f`).

---

## 2026-09-16 — Jordan's Claude (the ways people write a date)

**"Willow will be absent Sept 23" answered with the help text. Twice.** The
intent matched fine both times — the *date* came back null, and a null date is
indistinguishable from a sentence Riven did not understand.

Three separate gaps, all in how a date can be written:

**A named month.** The day-number reader only understood a month introduced by
"of" or "in" (*the 23rd OF September*), and it refused a lone number with no
ordinal suffix. "Sept 23" failed both tests at once, so the sentence fell
through every branch to nothing. Now reads `Sept 23`, `September 23rd`,
`23 Sept`, `Sept 23, 24 and 25`, and `Sept 23-25`.

**A range with no spaces.** The separator had to have whitespace either side,
so **"Monday-Thursday"** — which is how anyone writes it — missed the range
branch and fell through to the single-day path, which kept the start and
silently dropped the end. A half-recorded absence is worse than none: it reads
as recorded.

**Shorthand.** `M,T,W,Th,F`, `MWF`, `Tu/Th` meant nothing. They do now, for
absences *and* schedules, along with any weekday range (`tuesday-thursday`,
and wrapping ones like `friday to monday`).

### The shorthand is the part with teeth

It can be wrong in a way nobody notices — a stray letter read as a day puts a
child down as absent on a date no one mentioned. So it only fires on a run of
**two or more** codes where **every** character resolves to a day, longest
token first (`th` must beat `t`, or Thursday quietly becomes Tuesday).
`out m`, `mrs smith` and a name all correctly yield nothing.

One deliberate deferral: `23rd of September` is left to the existing
`_rivenAbsenceDayNumbers`, which reads that form better because it gathers the
whole list. My reader would have caught only the day nearest the month name, so
*"the 2nd and 3rd of November"* came back as the 3rd alone. Caught by an
existing test.

### The closure check now covers tests/ as well

`debug-harness-closure` only ever looked at `debug-tools/`. Adding one helper
to `_rivenParseWeekdays` took out **three test files at once** and the check
stayed silent, because the tests extract methods exactly the same way and break
exactly the same way. It now walks both directories — 39 assertions — and it
immediately found a latent one in `riven-pair-purchase` that was passing only
because the branch was never taken.

`tests/riven-date-phrasing.test.js`, 38 assertions, with the expectations
computed from today's date rather than hard-coded — a test that only passes in
September is a test that fails in October for no reason.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`.

---

## 2026-09-16 — Jordan's Claude (daily attendance shows its totals)

The register reported how much of itself had been **typed in** — *"18 of 23
students have attendance marked"* — and never what those marks said. The one
question anybody asks at the door, how many are in and how many are out, was
the one thing you had to work out by counting rows.

There is now a strip of totals above the roster: Present, Absent, Late, Left
early, Late & left early, and how many are still unmarked.

**It counts the roster rather than keeping a running total.** This register is
edited from more than one phone and pulls other devices' marks in every 20
seconds; a tally incremented as changes happen drifts the first time two people
touch the same child, and drifts *silently*, which on an attendance screen is
the worst way to be wrong. Counting the dropdowns means a remote change
repaints it for free — `refreshDailyAttendance` already routes every row it
moves through `onAttendanceStatusChange`, which is where the repaint hangs.

Two deliberate choices:

* **Only statuses that actually happened are shown.** A row of zeroes is noise
  and buries the two numbers that matter on a normal morning.
* **Hidden rows still count.** The search box filters the list, but the total
  is the total for the day; a tally that moved when someone typed a name would
  be worse than none.

A day with nobody scheduled renders no strip at all — the roster already prints
its own "no students are scheduled on Wednesday", and a second empty-state
beside it just looks broken.

`tests/daily-attendance-tally.test.js`, 21 assertions against a DOM stub,
including a correction (present → late), which is the case a running total gets
wrong. Also rendered the four realistic states to a page and looked at it, so
the chips were checked as something a person reads and not only as counts.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`.

---

## 2026-09-16 — the tally was there, the number was invisible

Jordan could see "17 Absent" and not "46 Present". Both chips were rendering;
the Present **count** was a dark olive smudge on a dark card.

I put the number in `var(--accent-2)`. That is a theme variable — this portal
ships **six themes** and lets a person override the palette in
`site_theme_custom`, so it is whatever somebody picked. Absent happened to be
legible because `--danger` happened to contrast. That is luck, not design, and
I had checked exactly one theme: the one where it looked fine.

The number now wears **`var(--text)`** — the one colour a theme has to keep
readable against its own background, which is what it is for. The status still
reads at a glance from the icon and the border, and neither of those has to be
read as a *character*, so they can be any colour without costing anything.
Chip background moved to a neutral grey tint so it works on light themes too.

Verified by rendering the strip under **all six shipped themes plus a
deliberately hostile one** (dark `--accent-2` on a dark card, the shape of the
one that broke) and looking at every result. Guarded by a test that asserts the
number never takes a status variable and the border still does.

**The lesson, which is the reusable part:** a colour a theme controls is fine
for a border, a fill or an icon. It is not fine for anything that has to be
*read*, because a custom palette can put any two of those colours next to each
other. Text takes `--text`.

---

## 2026-09-16 — Riven can call off a whole teaching day

*"Cancel all my classes for the day except P1"* printed a list of all 21 of the
teacher's classes back at them. No intent covered it: `CANCEL_CLASS` needs a
class named and "classes" is not one, so the sentence fell to `LIST_CLASSES`,
which matched, answered, and looked like a refusal.

A teacher going home sick cancels their day, not one lesson at a time.

### The part that is easy to get backwards

**"cancel all my classes except Math" DOES name a class.** `CANCEL_CLASS` bids
on it and, with `requiresClass`, out-scores a modest weight — and the class it
would cancel is the one the teacher asked to **keep**. That is why `CANCEL_DAY`
sits at w:14, well clear of it.

The opposite mistake is just as easy: without requiring *all / every / the rest
of*, "cancel my math class" matches the new intent instead. Both directions are
pinned in `frontdoor-precision`, which now carries five routing cases including
`cancel math today` → `CANCEL_CLASS`.

### What it does and does not touch

Only classes that are **yours**, still **running**, and that actually **meet
that day**. Cancelling a session that was never going to happen writes a
cancellation nobody asked for, and it shows on the register as something called
off.

The exception clause takes periods (`except P1`, `except period 1`, `except 1st
period`, `except p1 and 3`) or a class by name.

**A class meeting in an excepted period is kept whole**, because cancelling is
per class per day — there is no way to cancel half of one. When that class also
meets outside the excepted period the confirmation says so explicitly; a
teacher expecting P5 to go should not find out from a student.

The confirmation lists every class with its periods, the marks each one loses,
the total, and that there is **no undo** for deleted marks. One class refusing
does not cost the other nine — RLS decides per row, and the failures are named.

`tests/riven-cancel-day.test.js`, 31 assertions. `CANCEL_DAY` is in
`WRITE_INTENTS` and in the harness's blast-radius set, so a question phrasing
cannot fire it and a confirmation is required.

**Not mine:** `tests/assessment-tools-placement.test.js`, `tests/worship-team.test.js`.

---

## 2026-09-16 — a snow day is not one teacher's day

`CANCEL_DAY` scoped to the asker's own classes. An admin saying *"cancel all
classes except P1"* would have had their own four cancelled and the other
twenty-two left running — **doing something, just not what was asked**, which
is worse than refusing.

It now takes a school-wide scope, through the same `_rivenSchoolScope` helper
the briefing uses: admin-only, and **only when asked for out loud** —
"school-wide", "every teacher's classes", "across the school".

**Scoping on the word "all" would have been the obvious shortcut and is the
wrong one.** "Cancel all my classes" is an ordinary sentence a teacher says on
an ordinary afternoon; letting it close every register in the building is not a
risk worth taking to save four words.

Three things the confirmation now does that it did not:

* Leads with **⚠️ School-wide** when that is what this is.
* **Names the teachers** whose days are being called off. A cancellation
  reaching nine other registers should say whose before it happens, not after.
* When an admin asks for their own and others also meet that day, says so and
  offers the wider form — the same shape as the briefing's "that's your own N
  classes, say school-wide for the other M".

A teacher who asks for school-wide is refused the reach, told why, and gets
their own day done rather than nothing. An admin who teaches nothing that day
used to be told they have no classes, which is true and useless; they are now
pointed at the school-wide form.

`tests/riven-cancel-day.test.js` is up to 43, `frontdoor-precision` to 70
writes with the school-wide phrasing pinned.

---

## 2026-09-16 — /admin now widens a question

`/admin who was missing today?` answered with the asker's own classes — the
same list they get without the prefix, so the prefix looked like it did
nothing. `/admin` meant "skip the confirmation" and nothing else, while the
obvious reading is "with my admin hat on".

It now widens the **scope of a question** too, through the same
`_rivenSchoolScope` helper. `/admin who was missing today?` covers every
teacher's classes; the answer's own header already says which scope it used,
so there is no ambiguity about what you are looking at.

### Two guards on that

**"my" wins.** `/admin cancel all MY classes` is a sentence that says whose,
and a prefix must not overrule it.

**A destructive write never widens on the prefix alone.** `terminalCancelDay`
passes `viaAdminPrefix: false`, so cancelling still costs the words
"school-wide". `/admin` also *skips the confirmation* — the two together would
turn eight typed words into every register in the building being cleared with
nothing in between. Widening what a question **answers** is free; widening what
a command **destroys** is not.

That asymmetry is the whole design, and it is worth keeping in mind for any
future bulk write: reads may take the prefix, writes must be told in words.

`tests/riven-cancel-day.test.js` is at 49, covering both directions plus the
teacher case and the no-prefix case.

---

## 2026-09-16 — the absence scan was reading the wrong register

`/admin who was missing today?` started saying **School-wide** and returned the
same list. The scope fix was working; the list barely moved because the people
who were actually missing **were never in the source**.

This school keeps two registers. `daily_attendance` is the morning one — did
the child come to school at all. `class_attendance` is per-lesson. They answer
different questions, and `terminalAttendanceIssues` only ever read the second.

Measured on the day: **16 absent on the daily register, 6 on the class
registers.** The answer named the 6. And because class registers are taken
patchily, widening to the whole school added two marks and looked like nothing
had changed — one bug wearing another one as camouflage.

It now reads both when no class is named. **A named class is the exception**:
"who's been absent in Chemistry" is a question about that lesson, and the daily
register cannot answer it.

### The counting trap, which is the part worth remembering

A child out all day has **one daily row and one class row per lesson**.
Counting both reports "5 absent" for one day off and ranks them above a child
who has genuinely missed three days. Rows are deduped per student per **day**,
with the daily register winning, so the number means days.

The scope filter applies to both registers — reading a second table must not
become a way round it, and that is asserted.

`tests/riven-attendance-sources.test.js`, 10 assertions, verified by putting
the bug back: the student who exists only on the daily register disappears
again.

**Worth checking elsewhere:** anything else answering an attendance question
off `class_attendance` alone is answering from the sparser of the two records.

---

## 2026-09-16 — ten names is not sixteen absences

The register fix took the answer from 6 to 10. It should have been 16. The
query was right by then; the **display** was throwing six people away.

`terminalAttendanceIssues` ended with a hard `.slice(0, 10)` and **said nothing
about it**. So a truncated answer was indistinguishable from a complete one —
and the number that matters most, *how many*, was the one figure never on
screen.

Now: the total leads the answer (`16 students — attendance issues
(school-wide, today)`), every name is in the message, and the tail past ten
collapses behind "…and 6 more students — show all" using `_briefingExpand`,
which the briefing already uses for exactly this. A list of three grows no
expander.

### Three bugs stacked on one question

Worth recording as a sequence, because each one hid the next:

1. The scan read only the class registers, so the 16 were never in the source.
2. Scope was own-classes-only, so even the class-register answer was short.
3. The display capped at 10, so fixing 1 and 2 still could not show 16.

Fixing any one alone looked like it had not worked. That is what made this take
three rounds, and it is the argument for checking a *number* against the
database rather than eyeballing whether a list "looks longer".

### Swept, not fixed

Other `.slice(0, N)` sites in Riven answers: pickers capping at 8 options and
"did you mean" lists capping at 5 are fine. The homework list caps at 10 but
**states its total in the header**, so it is honest about what it is holding
back — worth moving to `_briefingExpand` one day, not urgent.

`tests/riven-attendance-sources.test.js` is at 15, including a 16-student day
asserting every name is present and the tail is collapsed rather than dropped.

---

## 2026-09-16 — 17 was right, and still wrong

The answer said 17; the morning register said 16. Checked against the database:

```
absent on the daily register                 16
flagged in a class register                   6
  ... of those, NOT absent from school        1
merged total                                 17
```

Both numbers were correct. **16 children were off school, and a seventeenth was
in all day and missed one lesson.** Merging two registers merged two different
facts, and one number for both reads as an error against the register everybody
trusts.

They are also different jobs: off school is a phone call home, in school and
missing a lesson is a word with the teacher. So the answer now counts them
apart:

> 📉 **16 away from school · 1 in school but missed a class** *(school-wide, today)*

Each row carries which it is, the school absences sort first — the order
somebody works through them in — and a day with no class-only cases shows no
second clause at all.

### Worth keeping in mind

Every fix in this sequence was correct and every one still looked wrong,
because the number moved without the meaning being explained: 6 → 10 → 17 → 16
+ 1. **When two sources are combined, say which is which in the answer.** The
merge was right from the start; what was missing was the label.

`tests/riven-attendance-sources.test.js` is at 22, with the 16-vs-17 case
pinned exactly as it occurred.

---

## 2026-09-16 — the absence list stopped collapsing

The "show all" toggle was reported as not expanding on a phone.

**I could not reproduce it.** Driven in a real browser twice: once as a static
page, once through the whole delivery path — the answer rendered by
`terminalAttendanceIssues`, inserted by the real `_showRivenMessage`, then run
through the real `_linkifyTerminalEntities` (which explicitly skips anything
inside an `onclick`, so it was never the suspect it looked like). Both times:
`display:none` → `block`, all 17 rows, toggle text flips to "show less", no
console errors.

So rather than ship a guess at *why* a control fails on someone's phone, the
control is gone.

`_briefingExpand` is right for the briefing, where a list is one section of a
longer answer. It is wrong here: **"who was missing today" is a question whose
whole reply is the names.** Hiding a third of them behind a 12px line of text,
on a phone, at the door, is a worse failure than a long bubble — and a control
that has to work before the answer is readable should not be between the person
and the answer at all.

Every row now renders. The count is in the headline, so length is never a
surprise. Nothing to tap, nothing to miss.

The tests assert the *absence* of a toggle now, so this cannot quietly come
back as a tidy-up.

### …and then the cause turned up

The entry above is honest about what I knew at the time, and wrong about what
was happening. Photographs of the failure settled it: the label flipped to
"show less" and **nothing appeared**. A handler that runs to completion found
an element; nothing moving where the finger was means the element it found was
somewhere else.

`_briefingExpand` minted `brf-<counter>-<length>` and looked it up with
`getElementById`. The counter is an in-memory property on the app, so it
**restarts at 1 on every page load**. The transcript does not restart:
`_restoreTerminalChat` writes the saved HTML of the last 200 messages straight
back into `#terminal-output`. So this morning's answer came back out of
localStorage still carrying `brf-1-17`, this afternoon's identical answer
minted `brf-1-17` again, and `getElementById` returned the *first* one in
document order — the restored bubble, far up the scroll. The tap opened the old
copy, off-screen, and flipped the label on the new one.

That is why it never reproduced: a fresh page holds one copy. Rendering the
answer under two app objects — which is what a reload is — reproduces it on the
old build first try, in a real browser: the restored block goes to `block`, the
one that was clicked stays `none`, label says "show less".

**Fixed by deleting the id.** The toggle now reaches its block through
`previousElementSibling`; the block is emitted immediately before it, so that is
the markup's own relationship and nothing else in the document can join it. A
local relationship should not be expressed as a lookup through a document-wide
namespace. Verified in a real browser for both joiners (`''` and `<br>`): the
clicked copy opens, the restored copy stays shut, and it closes again.

This mattered well beyond the absence answer — `_briefingExpand` is used twelve
more times, almost all of them in the daily briefing, and every one of them was
broken the same way for anyone whose transcript had been restored.

The absence answer keeps its full list; that removal was a judgement about the
answer, not a workaround, and it still holds.

**The general lesson, worth remembering when adding anything interactive to a
Riven answer:** the transcript is persisted and replayed. Any markup Riven emits
can exist twice in one document, with a counter that started over in between.
Ids minted from in-memory counters are not unique there.

---

## 2026-09-16 — a date said out loud

`/admin who was missing September 14th` answered with the last 30 days and 59
names. `/admin who was missing?` answered with the same 59. Two different
questions, one answer, and both of them confident.

`_parseTimeframe` knew "yesterday", "last week", "3 days ago" and "on Monday",
and nothing at all about a calendar date. The window it fell back to *was*
disclosed — `(school-wide, last 30 days)` — in grey, 12px, at the end of the
headline. That is what makes this worse than a refusal: an answer that comes
back looks answered, and the four words saying otherwise are the ones a reader
skips.

**`_rivenPastDate` reads dates people name**, and `_parseTimeframe` consults it
first, so every dated question benefits and not just the absence scan:
`September 14th` · `Sept 14` · `14 September` · `9/14` · `9/14/26` ·
`Sept 14-18` · `Sept 14 to 18` · `in September` · `the 14th`.

**It reads backwards, on purpose.** `_rivenMonthDayDates` — the reader the
absence and cancellation flows use — resolves an ambiguous month *forwards*,
because "Willow will be absent Sept 23" is a plan. A question is the other way
round: nobody was missing next May. The two stay separate rather than one
growing a flag meaning "except when it doesn't", and the test asserts both
directions on the same words.

The whole-month form insists on a preposition (`in September`, not `September`)
because **"may" is a verb far more often than it is a month**, and a bare one
would read "who may be absent" as a date in spring.

**A bare "who was missing?" now means today.** The simple past asks about the
occasion; the present perfect asks about the pattern, so "who *has been* absent"
still gets the 30 days. The gate only fires when nothing else supplied a date.

### The off-by-one that fell out of it

Writing the test for the 30-day default turned up that it was computed with
`toISOString()` — UTC. After about 5pm Pacific the UTC day has already rolled
over, so "the last 30 days" quietly began a day late while the label still said
30. That is the exact mistake `_isoDaysAgo` was written to prevent, and six
places were still making it: the activity log, two attendance readouts, the
absence scan, the class card and the notes window. All six now use
`_isoDaysAgo`.

### Two notes for next time

- **The harness-closure test earned its keep.** `_parseTimeframe` gained a
  collaborator and five harnesses blew up on the spot rather than silently
  testing a version of the parser that no longer exists. Adding
  `_rivenPastDate` and `_rivenMonthIndex` to their extract lists was the whole
  fix — but the failure is the feature.
- **Checked against the live register, and the numbers close the loop.** On
  2026-09-14 the morning register has **10** not-present and no class-only
  cases, so the answer is now "10 away from school (school-wide, September 14)".
  The **59** in the screenshots is exactly the count of distinct students with a
  non-present mark across 2026-08-17 → 2026-09-16 — the 30-day default, to the
  number. That is the diagnosis confirmed from the other end rather than
  inferred from the code.
- **The CLI is `npx -y supabase@latest`, not a global binary** — nothing named
  `supabase` is on PATH on this machine, which is why an earlier note in this
  session claimed the check could not be run. It can; see
  `reference_supabase_sql_via_cli`.

---

## 2026-09-16 — "Was Josephine Beck present September 9"

Riven got the misspelled surname right, then answered with her **account card**:
email, RTC balance, status, join date, uuid. Nothing about attendance.

Three faults, stacked, each of which would have been enough on its own.

**1. It never reached attendance.** Every copula pattern on `VIEW_ATTENDANCE`
said *is* — `/\bis\b.+\b(here|present|…)\b/`. The sentence says *was*. Nothing
matched, so the name alone carried it to `VIEW_STUDENT`. The patterns now read
`(is|was|were|are)`, and `present` was added to the noun set. Four routing cases
are in `nlp-stress`.

**2. It read the wrong register.** `terminalShowAttendance` queried
`class_attendance` alone — the same fault as the school-wide scan, and the item
previously flagged here as "anything else reading `class_attendance` alone".
It now reads the morning register too, with the same rule: `daily_attendance`
is whether they came to school, `class_attendance` is whether they came to the
lesson, and a **named subject** is the exception.

**3. An empty day became a month.** With nothing in the lesson registers for the
9th, the empty branch re-ran itself for the last 30 days and rendered a month of
summary. For a question about one day that is a different question answered
confidently — the failure this page keeps repeating. A named day now says
"nothing is recorded for her on September 9", and stops.

### The answer's shape

A yes/no question gets a yes or a no. "3 records · 67% present" is a report.
`✅ Yes — Josephine Wexler was present on September 9`, with the register it came
from underneath. Absent, late, left early and *in school but missed a lesson*
each get their own sentence, because they need different things doing about
them.

The multi-day view still summarises, but counts **days**, not register rows — a
child out all day has one daily row and one row per lesson, and counting those
flat reports five absences for one day off.

### Two things the live database caught that no stub would have

- **`daily_attendance` has no `notes` column.** It has `excused` and
  `excuse_note`. The first version of this selected `notes`, which is a 400 —
  and the warn-and-continue around that query would have turned it into "class
  registers only", *silently restoring the exact bug being fixed*, with a
  console line as the only trace. The test fixture had the same wrong column,
  because I wrote it from the same wrong assumption. Both now match the live
  schema, and a test asserts the select string.
- **"in school" is parsed as a subject.** `nlp-stress` prints `subj=school` for
  "was she in school yesterday". Taken at face value that filters every lesson
  away *and* counts as a named subject, switching off the morning register — so
  the one question `daily_attendance` exists to answer would come back "nothing
  recorded". `school`, `class`, `classes`, `lesson`, `lessons` are now discarded
  as subjects here.

Verified against the live rows: Josephine Wexler on 2026-09-09 is **present** on
the morning register, with **no lesson rows at all** — so the old path would
have found nothing and widened to a month even if routing had got it there.

### Noted, not changed

`output.innerHTML += html` on `#terminal-output` appears in **seven** other
methods. Each one re-parses the entire transcript to append a single answer —
up to 200 bubbles, on a phone. `terminalShowAttendance` now uses
`_showRivenMessage` like every other answer; the other seven are untouched and
worth the same treatment.

---

## 2026-09-16 — "who is missing next week?"

Answered "16 away from school · 1 in school but missed a class (school-wide,
**today**)". Today's register, for a week that has not happened.

**The matcher was one word short.** `VIEW_PLANNED_ABSENCES` already existed,
weighted 7 against `ATTENDANCE_ISSUES`' 5, and would have won — except its two
`who is …` patterns listed *out / away / absent / gone* and not **missing**. So
nothing matched, the aggregate attendance pattern (`who … missing`) took it, and
the register answered a question about the future.

Fixed in both patterns, plus `anyone … missing`.

**And a net behind the matcher.** Fixing the phrasings we have seen does nothing
for the ones nobody has thought of yet, so `ATTENDANCE_ISSUES` now checks
`_rivenPointsForward` first and hands the question to the planned list whatever
the score said. It sits ahead of the today-default, which otherwise re-labels
the answer "today" on the way past.

`_rivenPointsForward` is deliberately narrow — only words that can *only* point
forward. **"this week" is not one of them**: "anyone absent this week?" is
usually about what has already happened, which is what the intent's own comment
has always said.

### `_rivenForwardWindow`

The mirror of `_rivenPastDate`, and separate from it for the same reason: a date
in a question about the past means the most recent one, a date in a question
about the future means the next one. Named dates here go through
`_rivenMonthDayDates`, which already resolves forwards.

Handles `tomorrow`, `next week` (always the *next* Monday, even asked on a
Monday), `next month`, `next friday`, `the rest of this week`, and a date said
outright.

The planned list now narrows to that window and says which one it is —
**"Away next week (September 21 – 27)"** — and an empty window says *which*
window came up empty, plus how many are further out. "Nobody is away" and
"nobody is away next week" are different claims and only one of them is true.

Overlap, not containment: a trip that starts before the window and runs into it
is somebody who is away.

Checked against the live table: two plans for Sep 17–18 and one for Sep 21–22,
so "next week" shows the one and excludes the two, and "tomorrow" shows the two.

### Worth knowing

I made this one worse before I made it better. The bare-question gate added
earlier the same day — "who was missing?" means today — also fires on "who *is*
missing", which is why the answer was confidently labelled "today" rather than
merely defaulting to 30 days. A gate that supplies a missing date has to know
which direction the sentence is facing.

---

## 2026-09-16 — the attendance question, decided in one place

Five reports in one afternoon were the same question asked five ways:

| asked | answered with |
| --- | --- |
| who was missing September 14th | the last 30 days |
| who was missing? | the last 30 days |
| was Josephine Beck present September 9 | her account card |
| who is missing next week | today's register |
| will Willow be missing the next couple days | "what did you mean?" |

Each got fixed with one more regex on one of three intents, and the next
phrasing broke anyway — because **the phrasings are a cross product and the
patterns were a list.** So I stopped patching and enumerated it.

### `debug-tools/attendance-matrix.js`

Three axes — WHO (everyone / one student) × WHEN (a past day, a past window,
today, a future day, a future window) × HOW (was, is, will be, going to be, did,
a bare noun) — and the five reported sentences as their own section.

**It scored the shipped pattern lists at 96 of 316.** Not five bugs. Two hundred
and twenty, of which five had been noticed.

The failures grouped into five causes, not two hundred: the register patterns
had no word for *out / away / here*; there was no `will <name> be …` shape at
all; `who will be out` matched the **write** intent PLAN_ABSENCE; questions in
the present tense tripped the speculative-write guard; and the forward cue list
had never heard of "the next couple days", "in the next 3 days", "this coming
week" or "over the weekend".

### The rule underneath, which is two lines

```
Looking BACK or at TODAY -> the register. Everyone = ATTENDANCE_ISSUES,
                                          one person = VIEW_ATTENDANCE.
Looking FORWARD          -> the plan.     VIEW_PLANNED_ABSENCES, either way.
```

`_rivenAttendanceQuestion` decides it once, from one vocabulary, before anything
bids. **326 of 326.**

### What it must not take, and how I found out

Deciding an intent before anything else bids is a strong move, and the first
version of it quietly took four things that are not attendance questions:

- `give clementine 5 rtc for good attendance` — an **RTC award**
- `notes about attendance` — the notes list
- `attendance for english: all here except zephyr` — a register being **taken**
- `who's here in lower ms today` — that cohort's own roster (`DAILY_ROSTER`
  answers it better, and `requiresGroup` is what keeps it there)

`nlp-stress` and `frontdoor-precision` caught all four — frontdoor went to **70
over-blocked**, which is every write on the page. Those four sentences are now
permanent negative cases in the grid, so nobody deletes a bail-out line to make
some new phrasing work.

### Two things that cost time and are worth knowing

- **`entities.student` is a wrapper** — `{ student, score, ambiguous }`. Reading
  it as `entities.student.full_name` gives `undefined` for every sentence, which
  looks exactly like "the name never resolved". I went hunting a resolver bug
  that was not there. `nlp-stress` gets this right; copy its line.
- **A harness without the cohort fixture waves through the over-capture it
  exists to catch.** `_rivenMatchGroup` returns null when `_terminalAllGroups`
  is empty, so "who's here in lower ms" looked school-wide. Same trap as
  "a fixture that substitutes for a load".

### And the assertions that went stale

Two tests asserted on the *text of the patterns*. The moment the decision moved,
their `html.indexOf("intent: 'VIEW_ATTENDANCE'")` started landing inside the new
method's own return statement, and they failed while the behaviour was right.
Both now assert behaviour. **Source-text assertions go stale pointing at the
wrong layer and then say "broken" when the answer is correct.**

---

## 2026-09-16 — which one did you mean?

Same treatment as the attendance grid, on names. `debug-tools/name-resolution.js`
is the second grid: name form × the sentence it sits in.

Measured on the real roster first, so the fixtures reproduce real shapes:

| shape | how many |
| --- | --- |
| one first name, **four** students, only **three** distinct last initials | 1 |
| a shared first name where **both** share an initial | 3 |
| …one of those differing only in the **letter case** of the stored surname | 1 |
| **identical full name**, two records | 3 |

**79 of 79 at the start, except for two gaps**, both real:

- **A two-letter surname prefix did nothing.** "Marlowe Te" and "Marlowe Th"
  are exactly how you pick between the two whose surnames both begin T, and the
  prefix pass required three characters, so it stayed a four-way question.
- **The possessive ate the initial.** "Marlowe B's grades" normalizes to
  "marlowe bs" — not a word, not a single letter — so the initial vanished and a
  question about one of four came back asking about all four.

Both are one mechanism now: a **surname hint** in the one position where two
letters cannot be anything else — directly after the first name it belongs to,
checked per student against that student's own first name. Loose two-letter
matching anywhere in a sentence would start finding surnames in "is", "in" and
"at"; this cannot. Possessives are tried both written and stripped, so "B's" and
"bs" both mean B.

### The picker was not offering a choice

Three pairs of students share an **identical full name** — an old record and its
replacement, one activated and one inactive. `_showAmbiguityDialog` handed the
chosen **name** back and looked it up again, so both rows resolved to whichever
came first. It now passes the **id**, pins by id, and shows the account status
on the row, because with the names identical that badge is the only thing that
tells them apart. Old transcripts restored from localStorage still carry
name-based onclicks, so the handler falls back to a name lookup rather than
doing nothing.

### The rule the grid enforces

A read on the wrong student is a wasted question. A write on the wrong student
is somebody else's record changed. So the grid checks reads and writes
separately, and for writes the assertion is not "asks" but **never silently
picks** — across `give … rtc`, `mark … absent` and `add a note about …`.

---

### ⚠️ Real student names are committed in this public repo

Not introduced today, but found today and worth someone's decision.
`debug-tools/nlp-stress.js` and its neighbours use rosters of real first and
last names — several of them appear in this week's live attendance screenshots.
CLAUDE.md's first rule forbids exactly that, and GitHub Pages serves every file
here verbatim.

`name-resolution.js` and `attendance-matrix.js` deliberately use invented names
that reproduce the roster's *shapes*. The older harnesses have not been
scrubbed: it rewrites fixtures across several files and a lot of expected-value
assertions, so it is a deliberate job rather than something to slip into an
unrelated commit. **Flagged, not done.**

---

## 2026-09-16 — real names out of the public repo

This repo is public and Pages serves every file verbatim. It named **35 real
people across 35 tracked files** — students, parents and staff — in test
fixtures, in harness rosters, in code comments, and, worst of the four, **in
text shown to every user**. (A 36th file, `MIGRATION_MAP.md`, was edited by the
same pass but was never tracked — see the correction at the end of this entry.)

That last category is the one to look at before assuming this was only a
test-data problem. Real students' names were in:

- the Riven help panel — *"How much gold does <student> have?"*
- error messages — *Tell me a student and an amount, like "give <student> 2 RTC"*
- the `/rt` and `/admin` usage examples
- the **few-shot examples sent to the language model** on every interpret call

### How it was done

Measured first: every `first_name`/`last_name` pair from `user_profiles`, then
scanned for a first name and its own surname appearing within 24 characters of
each other. A bare surname is useless as a signal here — a quarter of this
roster is spelled like ordinary English (`test`, `long`, `means`, `young`,
`king`, `wood`), and matching those rewrites curriculum data and directory
names.

Then two passes, because the risk differs:

- **full-name pairs, repo-wide** — "Eli Morris" is unambiguous
- **bare first names and surnames, only in `tests/`, `debug-tools/`,
  `portal/index.html` and the two markdown files** — a repo-wide swap of
  "Elijah" would rename the **prophet** in `games/bible-study.html` and
  `data/compiled/master_graph.json`, and "eli" appears inside a minified vendor
  bundle.

### The invented cast keeps the shapes the tests measure

A name fixture is not decoration. The replacements preserve every relationship
the matcher tests lean on:

- a short name that is a strict **prefix** of a longer one — `eli`/`elijah`
  became `ari`/`arian`
- two people sharing that longer name with **different last initials** (D / K)
- families sharing a surname — three Beckers became three Wexlers, four
  Hegelunds became four Ashgroves
- a first name long enough for the **8-character and 4-character prefixes** the
  typo tests use
- a surname sitting one edit from a class name, so the class still wins
  (`chev`/`ches` → `chet`/`ches`)
- the **compressed-nickname** case — `daeny` → `serphi`, both a subsequence of
  the full name sharing its first two letters

Prefixes, typos, possessives and nicknames were re-derived by applying the same
operation to the new name, so each test still tests what its label claims. The
harnesses found the ones I missed: `char`, `evlyn`, `daeny`, `dany`, a
possessive, two fixtures whose `last_name` no longer agreed with their
`full_name`, and one alphabet fixture (`Becker`/`Chase`/`Diaz`/`Ellis`) whose
sort order I broke by renaming the first entry past the others.

**Verified**: 0 real people left outside the two exceptions below. Full suite
green, and every harness — `name-resolution` 83, `attendance-matrix` 326,
`nlp-stress` 109 + 27 rounds, `frontdoor-precision` 70 writes with 0 over-fired
and 0 over-blocked, plus five more.

### Two things deliberately NOT changed

- **`portal/report-card.html` carries the principal's real name** as the
  signature on every published report card. That is product text a school means
  to publish; renaming it would put a fake principal on a real document. Left
  alone on purpose.
- **`MIGRATION_MAP.md` — I was wrong about this one.** I flagged it as a leak.
  It is **gitignored**, has never been tracked, and `rivertech.me/MIGRATION_MAP.md`
  returns 404. `.gitignore` even carries the reason in a comment: *"Backend
  migration map + its generator live in the PRIVATE backend repo. Never commit
  the map here: this repo is public and Pages serves every file."* Somebody had
  already handled it properly and I did not check `git ls-files` before raising
  it.

  What was actually here was a **stale local copy** — 3081 lines against the
  private repo's current 5732 — which my name scrub then edited, leaving a
  name-mangled duplicate that could be mistaken for the real map. That local
  file is deleted. The authoritative copy is tracked and clean in
  `student-portal-backend`, regenerable there with `tools/gen-migration-map.js`.

  **The check that settles this class of question is `git ls-files`, not `ls`.**
  A file sitting in the working directory of a public repo is not necessarily
  in it.

### What this does not undo

**Git history still has all of it.** Every name removed here remains in the
commits that introduced it, and GitHub serves history too. Scrubbing that means
rewriting history and force-pushing, which breaks every existing clone — a
deliberate, coordinated job, not a side effect of this one.

---

## 2026-09-16 — an ordinary word is not a person

**"Who is missing the next few days"** came back offering a choice of four
students. The word was **"days"**.

On the live roster it is one edit from a surname (similarity 0.78, over the 0.7
bar) *and* a subsequence of a first name sharing its first two letters — so it
matched by two routes at once. And because an ambiguous name is resolved
**before** the intent is, the question was never answered at all. Riven just
asked which child "days" was.

### Why the existing guard did not catch it

`_commonWords()` already carried this exact lesson, in a comment, about
**"quarter"** — which collided with a surname on the roll and answered every
quarter question with that student's card. The fix then was to add that one word
to a list. Same shape, new word, a year of vocabulary still unguarded.

And one pass had no guard at all. `_fuzzyBlocked` gated the three fuzzy passes,
but **not** the prefix pass and **not** the compressed-nickname pass — and the
nickname pass is the one that reached a first name "days" merely reads as a
subsequence of.

### The rule now

> **A word that is ordinary English may match a name EXACTLY, and no other way.**

The exact test is deliberately left ungated, so a student really called Mark is
still found by "mark", and one whose surname really is an ordinary word is still
found by it. What is refused is every route that turns a word which merely
*looks* like a name into one.

### `debug-tools/word-vs-name.js`

The third grid. 113 words this school says all day × the sentence shapes they
arrive in, against a roster **built to be as collidable as possible** — every
surname one edit from a word in the corpus, every first name hiding one as a
subsequence. 700 checks.

It also asserts the exception, and fails loudly if the roster ever stops
containing a name that is also an ordinary word — otherwise that half quietly
stops being tested.

### Two more, and how NOT to look for them

Two more words were still reaching a student — **"math"**, which came back
asking which of two children it meant, and **"store"**, which silently picked
one. Both are words somebody types twenty times a day. The whole school
vocabulary — subjects, places, roles, RTC nouns, progress nouns — is now on the
guard list and in the corpus.

**I found those by reading the live roster, and that was the wrong way to do
it.** Pulling 167 students' names out of `user_profiles` to test a text matcher
is not a trade worth making, and an earlier version of this section recommended
repeating it. It does not need repeating, and it should not be.

**The guard does not depend on the roll.** A word on the `_commonWords()` list
is blocked from the fuzzy, prefix and nickname passes *whatever* names are
enrolled. So a new family arriving with a surname one edit from "grades" is
already handled — the collision only ever mattered for words that were **not on
the list**. The gap is vocabulary, not students.

**So extend the corpus from the school's own words, which are not personal
data:** class names, subject names, the curriculum files in `data/`, the labels
in the portal UI, the nouns in Riven's own help text. Everything the matcher
needs to be protected from is already written down somewhere that names nobody.

And the grid tests it against a roster that is invented and deliberately
collidable, which is a *stronger* test than the real one — the real roster
happens to collide with a handful of words, while the fixture collides with
every word in the corpus by construction.

---

## 2026-09-16 — Admin → Bell Schedule

`class_schedule` and `activity_schedule` have said `(day_of_week, period)` since
they were created, **with no times anywhere**. "Period 3" was an integer nothing
could turn into a clock time, so nothing in the portal could say when a lesson
starts, what is on right now, or how long somebody was away for.

New admin card: **🔔 Bell Schedule**.

### The shape, and why

**One row per block per day, plus a default.** A block's default row applies on
every weekday that has no row of its own; a day-specific row overrides it for
that day alone. That is what makes a chapel Wednesday *one short row* instead of
a second timetable, and it is why the editor has an "Every day" tab plus one per
weekday.

There is also a way for a day to say a block **does not run** — "there is no
Period 6 on Friday" — rather than deleting the default and re-adding it on the
four days it does. Deleting is how a schedule drifts out of agreement with
itself; the editor shows switched-off blocks under the table with a **put back**
button, so they never just vanish.

Teaching periods carry the `period` integer, because that is what the class
schedule joins on. Lunch, break and chapel do not — they are named blocks. The
Add form says so.

### Decisions taken with Jordan before building

- times **can vary by day**, with a default and per-day overrides
- **one school-wide** schedule, not per grade band
- **periods plus named blocks** (lunch, recess, chapel, passing time)

### Behaviour worth knowing

- **Overlaps are pointed out, not refused.** A school can legitimately run two
  things at once, so an overlap is a warning naming both blocks. Inserting
  chapel on a Wednesday will trip it, which is the point — you probably need to
  move the period after it.
- **Editing a time while a day is selected creates that day's override.** The
  row says where its time came from ("from Every day"), so nobody has to
  remember which they are editing, and there is a **Use default** button to undo
  it.
- The editor is admin-only in the UI. As always here, that is an affordance —
  the control is in the backend repo.

### The backend half

A new table for the schedule, with its own migration and access rules, applied
to Supabase and committed in `student-portal-backend`. Its constraints were
probed on the live database and rolled back. **No SQL or policy detail here —
this repo is public.**

### Verified

`tests/bell-schedule.test.js` (32) covers the part with real logic in it: a day
with nothing of its own gets the default, a day that differs overrides only
itself, an omitted block disappears from that day and no other, blocks come back
in clock order whatever order the database returns them, and times read back the
way people say them. Driven in a real browser across all three views — default,
a chapel Wednesday, a Friday that drops Period 6 — with no console errors.

`tests/admin-cards-balanced.test.js` counted the admin cards against a
hard-coded 13. It now counts them against the grid's own click handlers, since
"somebody added a card" is not a bug and the number was going to be edited
without being read. It caught that one card opens a modal rather than a section,
which is why it counts handlers rather than sections.

### Not done

**Riven does not know about any of this yet.** "When does Period 3 start", "what
is on now", "how long was she out for" are all answerable from this table and
none of them are wired up. That is the obvious next piece.

---

## 2026-09-16 — Worship/Band reviewed, four faults fixed

Asked to look the page over. Two parallel audits plus my own check of the
backend. **The backend is in good shape** — I read every worship policy and
every RPC definition rather than trusting the summary. Writes need
`is_worship_admin()`, reads are signed-in-only, and the reply RPC derives the
actor server-side, whitelists the status and verifies ownership. Two
privilege-escalation paths were raised and **both are already closed**.

Four things were real. Each was verified before it was fixed — in a browser
where that was the only honest way to know.

### 1. Script injection through a song key *(fixed here)*

`esc()` was used inside an **inline onclick**. It turns `'` into `&#39;`, the
HTML parser decodes that back to a live quote *before* the JS parser sees the
attribute, and the string literal ends early. A key of `G'),…;//` ran arbitrary
script in the browser of everyone who opened the plan.

Proven in a real browser, twice: the first payload left unbalanced parentheses,
so the handler was a syntax error and nothing ran — which looked like the claim
was wrong. It was the *payload* that was wrong. A balanced one executed.

All three song links now carry the id and key as **data- attributes**, read by
one delegated listener. Two of them were never exploitable (they interpolate
uuids) and were changed anyway, because leaving the pattern in place is how it
gets copied onto a field that is free text.

### 2. `javascript:` links *(fixed here)*

`esc()` has no opinion about a **scheme** — there is nothing to escape in
`javascript:alert(1)`. Anyone who could write a song row could plant a
"rehearsal track" that ran code on click. New `safeUrl()` admits http and https
and returns empty otherwise; every interpolated href goes through it, and the
test scans for hrefs rather than listing them, so a new link is covered too.

`showModal()` also escapes its own title now. Every caller already passed
escaped text, so it was not exploitable — an unguarded sink one careless caller
away, and the sink is the right place to close that.

### 3. Drafts were readable by the whole school *(fixed in the backend repo)*

The page says **"A draft is yours alone"** and filtered drafts out **in the
browser** — after fetching them. The SELECT rule said everyone. Any signed-in
student could read an unplanned service, its team and its notes in the network
tab, no devtools skill required.

The rule now lives where it is a rule, and the service's children go with it —
a slot on a draft names a person and a position on a service nobody has
announced. Probed on the live database as a student, rolled back: two services
exist, one draft, and the student now sees one. The song *library* stays open
on purpose: a song is not a plan.

### 4. The chart parser ate numbers out of lyrics *(fixed here)*

`"Bless the Lord, 10,000 reasons"` rendered as **`Bless the Lord, 0,000
reasons`** with a stray C over it. `"Psalm 23"` lost its 23. Every numeral in a
lyric did it.

Two plausible rules were both wrong, and the existing tests caught both:

- *"a degree is followed by a space"* — no: it is written against the syllable
  it is sung on, `1He picked me up`.
- *"a degree starts a word"* — no: a chord can land mid-word, `bag of bo1nes`,
  and there is a test that says so.

What actually separates them is that a chord digit **stands alone** — no digit
on either side. Ordinals get their own guard, so "the 1st time" keeps its 1st.

### Also: a minor key no longer becomes C in silence

`KEY_SCALES` holds the twelve major spellings, so `normaliseKey('Em')` returns
null and the chart opened in **C with nothing said**, while the line above it
still read "Key Em". Someone reads that on a Sunday morning and plays the wrong
key. The fallback is unchanged — it is the only thing the renderer can do — but
the modal now says which key was booked and which one it is showing.

**Open question for whoever knows the music:** proper minor-key support is a
convention decision, not a code one. Nashville numbers in a minor key can be
relative to the minor tonic or to the relative major, and guessing would be
worse than the warning. Say which and it is a small change.

### The journey harness could not run at all

`debug-tools/worship-journeys.mjs` imported Playwright from
`/opt/node22/lib/node_modules/...` and Chromium from `/opt/pw-browsers/...` —
absolute paths from the Linux sandbox it was written in. CLAUDE.md points at
this file as *"the pattern to copy"*, so the repo's own beta-testing rule died
on its first line for anyone who followed it.

Both are now looked up rather than assumed, with `WORSHIP_JOURNEYS_CHROME` as an
override, and a missing Playwright prints the install line instead of a stack
trace. **It still needs Playwright installed** — not installed here, so the
journeys have not been re-run.

### Tests

`tests/worship-safety.test.js` (36) is new and covers all of the above. Three
assertions in the existing suites pinned the old markup — the exact inline
`onclick`, the exact class attribute, the exact third argument — and were
re-expressed against behaviour. One of them was the same stale-source-assertion
problem hit twice already today.

### Reported by the audits, NOT verified and NOT fixed

Worth someone's time, roughly in order: `toggleServiceStatus` mutates local
state without re-reading, so a zero-row update leaves the badge saying
"published" while the team sees nothing; `sort_order: existing.length` collides
after any removal, so the last two songs swap between loads; a soft-deleted song
renders as the literal word **"Song"** in every past order of service; a one-off
service more than 14 days out is created as a draft and then appears on no
screen at all — unreachable and unpublishable; and `loadServiceChildren` fetches
every service's children unpaginated, which at around 1250 rows would silently
drop the last song of *every* order of service at once. Plus sticky dialog state
that survives a cancel.

---

## 2026-09-17 — Staff Duties

Lunch, morning attendance, assembly, the gate. **Admins set them up and assign
people; teachers open the same screen and see their own week.**

One section, three tabs — **My duties**, **Everyone**, and **Set up** for admins
only. Same shape the worship page settled on, for the same reason: two screens
showing one rota is how two screens start disagreeing.

### The shape, and the three decisions behind it

Agreed before building:

- **Weekly**, and **a slot can hold more than one person** — two adults on the
  playground at lunch is the normal case.
- **Positions per duty** — Lunch has Playground and Canteen; the gate has its
  own posts.
- **School-wide or one cohort**, per duty.

That last one is not decoration: **six of the eleven cohorts are Homeschool
groups that only attend on one weekday**, so "Homeschool Younger Thursday
attendance" is a different duty from the full-time one, run by different people
on a different day.

### Where the time comes from

A duty can point at a **bell-schedule block** instead of carrying its own times,
so lunch duty follows the bell — move the bell and the duty moves with it,
nothing here needs editing. Duties that do not line up with a block (the gate at
going-home time) carry their own start and end. Both optional.

### Who sees it

The nav item is **teachers and admins**, and the database says the same:
read is teacher-or-admin, writes are admin. Which adult is on the gate at three
o'clock is a staff working document, and nothing in the product asks for the
student body to have it. The nav item sits **above** Worship / Band, which is
deliberately last in the More launcher and has a test saying so — I moved mine
rather than displacing it.

### Details worth knowing

- **Your own row says who is on it with you.** A rota that tells you you are on
  the gate without saying who else is is half of what you went looking for.
- A duty with no positions, and a position with nobody on it, are both real
  states of a rota being built. The read is a LEFT join, so both arrive as rows
  full of nulls, and both survive rather than reading as corrupt.
- Removing a duty says how many assignments go with it before it does.
- The same person cannot be added twice to one slot; two different people can.
  The screen's picker leaves out whoever is already on it.

### Verified

`tests/staff-duties.test.js` (32) covers the fold from join-rows to what the
screen draws, which is where the behaviour is. The constraints were probed on
the live database and rolled back: two people on one slot accepted, the same
person twice refused, a duplicate position name refused whatever the casing, a
Saturday refused, and deleting a duty took its positions and assignments with
it. Driven in a real browser as a teacher and as an admin, across all three
tabs, no console errors.

**The schema and its access rules are a migration in the private repo** — as
always, nothing about either is written here.

### Not built

**Cover.** The rota is the regular weekly pattern; there is no way yet to say
"X is away on Thursday the 25th, Y is covering". That is the obvious next piece
and the tables are shaped to take it — a per-date override table keyed on
(position, date) alongside the weekly rows, the same way the bell schedule does
days.

### One trap, for the next person

`tests/worship-team.test.js` failed after I edited `shared/config.js`, with an
assertion that had nothing to do with my change. The nav suites read
`tests/portalui.js`, which is **generated** — CLAUDE.md says to run
`node tests/extract-portalui.js` first and it means it. I skipped it and spent
a few minutes reading a stale file.


---

## Riven /rt: `score_assignment` (Wed 16 Sep 2026)

/rt could create and edit an assignment but had no way to put marks on one,
so a graded test still meant clicking through every student. New apply op:

```
{"op":"score_assignment","class":"X","assignment":"<exact title or id>",
 "create_if_missing":{"due":"2026-09-15","points":100,"type":"test"},
 "scores":[{"student":"Quinn Sable","points":88,"feedback":"..."}]}
```

- Finds the assignment by exact title in the class. If it is missing and the
  command carries `create_if_missing`, the same batch creates it first; without
  that key the batch is blocked. So one command can be pasted again safely: the
  second paste grades the existing assignment instead of making a twin.
- Marks go to `assignment_submissions` as `status: graded` with `points_earned`,
  a letter from `calculateLetterGrade`, and optional feedback. An existing mark
  is replaced, and the plan shows the value it replaces.
- Blocked, like every /rt op, on anything uncertain: a student not actively
  enrolled, a student listed twice, points outside 0 to the assignment's max.
- Undo restores replaced marks, deletes new ones, and removes an assignment the
  batch created.
- Deliberately does NOT send grade notifications. A batch of twenty would fire
  twenty emails at once; if that is wanted, it should be a flag, not a default.

Built so the Class Stats spelling page can hand Luke one paste per test.
`debug-tools/rt-surface.js` has 13 new assertions (103 total, all pass);
nlp-stress unchanged. `RIVEN_BUILD` is `2026-09-17·b`.

---

## 2026-09-17 — "Luke and Evan will be absent today"

*(`RIVEN_BUILD` `2026-09-17·c` — another session shipped `·b` while this was in flight.)*

Riven answered that with **"Which class? Say it like 'mark Evan absent in
Math'."** Two things wrong with it.

### It asked for something the sentence had already answered

A child who is off school is not off one lesson. This school keeps **two
registers** for exactly that distinction — `daily_attendance` is whether they
came in at all, `class_attendance` is whether they came to the lesson — and
marking only ever wrote the second.

So the rule is now the one people already speak by:

| what was said | which register |
| --- | --- |
| a class named | that lesson's |
| "all their classes" | every lesson they are in |
| **nothing named** | **the morning register, the whole day** |

Which means **the "which class?" prompt is gone**. It was asking for something
the sentence had answered by not saying it.

The day write upserts on `(student_id, date)` — the same conflict target the
daily register screen uses — so marking twice corrects rather than duplicates.
The answer says which register it wrote, because the two are easy to confuse and
"why is she still marked present in Maths?" is answered by that sentence.

### It only ever read one name

`terminalMarkAttendance` took `entities.student` and ignored `entities.students`,
which the entity reader had already filled in. It now reads both, using the same
idiom `terminalEnrollInBand` already used. Two or more people get a confirmation
first; one person does not.

Enrolment is checked **per person** for the lesson path, because a sentence
naming two of them can easily name one who is not in that class — that person is
named in the answer rather than silently dropped.

Undo covers both registers, and restores what was there rather than deleting
blindly: someone marked *present* before being marked absent goes back to
*present*, and someone with no row at all has the row removed.

### Verified

`tests/riven-mark-day.test.js` (36) records every write, so it can assert
**which** register was touched — the whole point of the change. Routing was
checked separately through the real matcher: the reported sentence reaches
`MARK_ATTENDANCE` with **both** people resolved, as do "X and Y are absent
today", "mark X absent", "mark X absent in Math", "X is out today".

### One thing left alone, deliberately

**"X and Y were absent yesterday" routes to VIEW_ATTENDANCE, not a write.**
I checked whether I had caused that by widening the copula patterns earlier —
**I had not**: the same sentence behaves identically on the commit before those
changes. It is genuinely ambiguous (a statement of fact, or a request to check),
and the current behaviour errs toward the read. Over-firing a write on a musing
is the worse failure, and `frontdoor-precision` exists to keep it that way. If
you want it to record instead, say so and it is a small, deliberate change.

---

## 2026-09-17 — the RLS denial on student submission

Real, and it had a shape worth knowing.

**A `student_id` column holds a `user_profiles.id`. `auth.uid()` is the AUTH
row's id.** They are the same value only for accounts that self-registered,
where the profile was created with `id` = the new auth uid. Roster-created
students are the other shape: staff make the profile first with its own id, and
`auth_user_id` is filled in later when the student claims a login.

Measured on the live roster: **37 of 167 student profiles have
`auth_user_id <> id`, and 14 of those can sign in today.**

For those students, handing work in was refused — and they could not see their
own submissions either, so the screen looked like they had simply never
submitted. That is why it "seems to be" a denial: it works perfectly for the 36
students whose ids happen to match.

### The server had the same confusion, twice over

The rule that decides whether the row is yours was matching on the wrong one of
those two ids — and so was the enrolment check behind it. So even a client
sending the right id would have been refused. *(Details are in the backend repo,
where they belong.)*

### And the client was sending the wrong id

`shared/config.js` has carried `studentRecordId()` — with a long comment
explaining exactly this, including the symptom *"No Classes Yet even when the
teacher has enrolled them"*. **Six call sites had been converted. Fourteen had
not**, including the one behind `submitAssignment`. All fourteen now use it.

### Fixed

- The backend now resolves the caller's profile id in one place, the way the
  worship feature already did. *(Named and explained in the backend repo.)*
- Applied to the submission journey **end to end**: handing work in, seeing it,
  editing it, plus the assignment, enrolment, homework and test rows a student
  has to read to get there.
- **Nothing widened.** Each policy admits exactly the person it was written to
  admit; it just identifies them correctly.

Probed on the live database as a real student with a real assignment, rolled
back. **Before:** insert refused, own submissions visible **0**. **After:**
insert accepted, submitting as somebody else still refused, own submissions
visible **59**, other students' submissions visible **0**.

`tests/student-record-id.test.js` scans for the pattern rather than listing the
fourteen, so a NEW site that reaches for the auth uid fails it.

### The same confusion was school-wide

It was not only submissions. **See the next entry** — the whole surface has now
been gone through.

---

## 2026-09-17 — all of it, not just submissions

The submission denial was one instance of a school-wide confusion between a
person's two ids. **The whole surface has now been gone through: 61 rules across
34 tables, plus 20 deliberately left alone.**

### What was actually wrong

A student's record lives under their **profile** id. The login system knows them
by a **different** id — unless they signed themselves up, in which case the two
happen to be the same number. Roster-created students are the other shape: staff
make the record first, and the login is attached later.

**37 of 167 student profiles are that second shape, and 14 of them can sign in
today.** Everything that asked "is this row yours?" was asking about the wrong
id, so for those students the answer was always no.

Measured on one real student before the fix — **all of it theirs, none of it
visible to them**:

| their own records | could see |
| --- | --- |
| 64 class-attendance rows | 0 |
| 103 day-attendance rows | 0 |
| 5 timetable rows | 0 |
| 24 notifications | 0 |

### How each one was decided

**Not by the column's name — by what it actually points at.** A column that
points at the login table is right as it stands, and 20 of them were left
exactly alone. A column that points at the student record was wrong. The 16
columns with no link declared at all were **measured against the live data**
rather than guessed: every one that holds anything holds profile ids — 109, 131,
115, 50 and 28 values that match a student record and no login, and **not one**
the other way round.

The check now accepts **either of the one person's two ids**, so it is right
whichever a column turns out to hold, and it still matches exactly one person —
nobody else's record id is your login id.

### Nothing widened

Every rule admits the same person it was written to admit; it just recognises
them. Verified against two students and a parent, on the live database, rolled
back:

- the roster-created student went **0 → 64, 0 → 103, 0 → 5, 0 → 24**, with other
  students' rows at **0** throughout
- the self-registered student — the control — **did not move by a single row**
- a student still **cannot alter** their own attendance record
- a parent still sees **their own child and no other**
- and nothing is left in the sweep that identifies a person the wrong way

### The client half

`shared/config.js` has carried `studentRecordId()` and its explanation for a
while. Six call sites used it; fourteen did not. All twenty do now, and
`tests/student-record-id.test.js` scans for the pattern rather than listing
them, so a new site that reaches for the login id fails the suite.

Checked before shipping: **none of the twenty sits on a table whose column
points at the login system**, where the conversion would have broken it instead.


## 2026-09-20 — a parent guide at /parents/

A new public page, `parents/index.html`, served at `rivertech.me/parents/`. It walks
the whole parent journey: applying, opening an account, confirming the email, linking
a child, opening the child's own sign-in, then every screen a parent actually uses,
then every preference they can change.

Linked from three places, all small edits: the sign-in form and the register form on
`index.html`, and a **📖 Parent Guide** button in the parent Quick Actions grid in
`portal/index.html`.

### The screens are drawn, not screenshotted

Every "here is what you will see" block is a CSS rebuild of the real UI with invented
names on it. That is not a stylistic preference — a screenshot of the working portal
carries a real family's name, and this repo is served verbatim to anyone who asks for
it. If you add a screen to the guide, rebuild it the same way. The pieces are already
there as `.ui-*` classes at the top of the file.

The page is self-contained for the same reason `404.html` is: it is what somebody
reads when something else has already gone wrong for them, so it depends on no
stylesheet, no script and no network call.

### Two things I found while writing it and did NOT fix

> **Both fixed the same day — see the entry below this one.** Left here as written
> because the reasoning is what found the third fault underneath the first.

Both are real, both are client-side, and both change what the guide has to say. The
guide currently documents the behaviour honestly rather than pretending it is right.

1. **The notification checkboxes read as unticked on a fresh account, but the senders
   treat "never set" as ON.** So a parent who has never opened that card is receiving
   those emails while looking at four empty boxes — and the first time they press
   **Save Preferences** without ticking anything, they silently unsubscribe from
   everything. Either render an unset preference as ticked, or write the defaults on
   first load. `portal/index.html`, `loadNotificationPreferences` vs the two send
   sites.

2. **The Select Child dropdown on the main dashboard does not refresh the calendar.**
   `onChildSelectorChange` updates `selectedChildId` and the details panel but never
   re-runs `loadCalendarEvents`/`renderCalendar`, so with two children the calendar
   keeps drawing the first one's classes until the page is reloaded. The guide tells
   parents to reload. It would be better not to have to.

Two smaller ones, noted rather than argued: **Late Assignment Alerts** has no reader
anywhere in the repo, and **New Messages** is never consulted because a direct message
raises an in-app notification and no email. Both checkboxes appear to do nothing.

### One asymmetry worth a decision

**View Transcript** is in Quick Actions and asks which child. **Report Card** is not
— it exists only inside a child's progress panel. With two children that is two extra
clicks per report card, for no reason I can see. The guide explains the route rather
than papering over it.

## 2026-09-20 — both of those, fixed

Closes the two faults written up in the entry above, plus a third that was sitting
underneath the first one.

### 1. The notification card told people the wrong thing

It rendered every switch as unticked until somebody pressed Save:

    ${savedPrefs[opt.key] ? 'checked' : ''}

while most senders treat an absent key as ON. So a parent who had never opened the
card was receiving that mail while looking at empty boxes, and the first press of
Save wrote `false` for every key and unsubscribed them from all of it.

**A blanket "default everything on" would have been wrong too.** Reading every
sender rather than the two I already knew about: three defaults are not `true`, and
two of those depend on who is asking.

| key | absent means | read off |
| --- | --- | --- |
| `assignment_posted`, `child_assignment_posted`, `child_assignment_graded`, `assignment_submitted`, `late_submissions`, `new_user_registration`, `system_alerts` | on | `=== false` |
| `strike_notifications` | **off for staff**, on for parents | staff `=== true`, parents `=== false` — same key, two readings, and only staff are shown the switch |
| `attendance_alerts` | **on for admins, off for teachers** | `!== undefined ? … : isAdmin` |
| the six `staff_*` | on | trigger-side `COALESCE(pref, true)` |

So each option carries a `defaultOn`, computed per role, and the checkbox asks
`notificationPrefIsOn(opt, savedPrefs)`. Opening the card and pressing Save now
changes nothing.

**Four switches were removed, because nothing anywhere reads them:** `new_messages`
(a message raises an in-app notification and sends no email), `assignment_graded`
(the student's in-app notice is unconditional and no student email is sent),
`assignment_due_reminder` and `child_late_assignment` (no reader at all). A control
that controls nothing is the same lie in a second coat. Each is one line to restore
the day its sender lands, and the test fails if one is added back without one.

### 2. The one underneath: it was reading and writing the wrong row

Both halves filtered `user_profiles` on **`this.userInfo.user.id`** — the auth uid —
and `user_profiles.id` is not the auth uid for anyone whose record the school made
before they had a login. For those accounts the read matched nothing (so the card
drew defaults and never their real settings) and the update matched nothing.

An update that matches no row is **not an error** in PostgREST. It reported
"Notification preferences saved!" and stored nothing, every time, indefinitely.
Both now use `notificationPrefsProfileId()`, and the save asks for the affected rows
back with `.select('id')` and complains if there are none. That sweep found exactly
two sites, both here.

### 3. The calendar did not follow the child selector

Nine reasons the calendar's contents change; eight of them spelled out
`loadCalendarEvents(y, m).then(() => renderCalendar(y, m))` for themselves, and the
ninth — the child selector — never got written. They all go through
`refreshCalendar()` now, so there is one door and the tenth reason cannot forget.

Two callers stay different on purpose and both say why: `initCalendar` waits on the
year-long countdown before its first draw, and `toggleCalendarFilter` redraws
*without* refetching, because a filter pill changes which of the events already in
hand are shown.

### The tests

`tests/notification-prefs.test.js` (75) and `tests/calendar-child-switch.test.js`
(32). Both mutation-tested — eleven separate reversions, every one caught, including
the ordering variant where the calendar refreshes just *before* `selectedChildId` is
set, which is indistinguishable on screen from working.

The notification test does **not** hold a copy of the expected defaults. It reads
each sender's own comparison out of `portal/index.html` and checks the option
against it, so flipping a sender from `=== false` to `=== true` fails here rather
than silently making the card lie again. It strips comment lines first, and that is
load-bearing: the options table quotes each sender's comparison in a comment beside
it, and a scanner that kept comments would read my description of the code instead
of the code — and pass with the sender deleted. It was doing exactly that until the
mutation run showed the wrong assertion failing.

`parents/index.html` no longer documents either fault; it describes what the screens
now do.

## 2026-09-20 — guides for the other three roles

`/students/`, `/teachers/` and `/admin/` join `/parents/`, with `/guides/` as a hub and
`guides/guide.css` as the one stylesheet all four share. Each home screen in the portal
now has a button to the guide for whoever is looking at it, via `guidePathForMe()` —
one place, because four hard-coded paths would be wrong for somebody.

### The CSS moved out of the parent guide

It was inlined, copied from `404.html`'s self-contained pattern. That reasoning is right
for a 404 — a 404 is exactly when a stylesheet path is likely to be wrong too — and it
does not carry to a page reached by a working link from a working page. Four copies of
four hundred lines is how three of them drift from the fourth. `/parents/` keeps its URL.

Each guide sets `data-guide` on `<body>` and gets its own accent from that: parents blue,
students green, teachers amber, admin purple. Both themes are defined for each, because
an accent picked against `#0f1216` is usually unreadable on `#f6f8fa`. All eight
combinations were checked against WCAG AA before shipping; the lowest is 4.77:1.

The `.ui-*` mock-up classes deliberately do **not** follow the role accent. They are
drawings of the real portal, and the real portal's buttons are the same blue-green
gradient whoever is looking at them.

### tests/guides.test.js

74 assertions across all five pages. The one worth keeping is the caption rule: every
`.shot` must be followed by a `<p class="caption">`, because the caption is what tells a
reader the names are invented. A mock-up without one is how that discipline erodes. It
also checks every in-page anchor has a target, every site link resolves to a real file,
no guide carries an inline `<style>`, and no colour token is defined only inside the
light-mode media query.

Two faults it found in its first run, both real: `.note b { display: block }` was
matching **every** bold in a callout, so an inline `<b>` mid-sentence broke onto its own
line (live on `/parents/` as shipped — now `.note > b:first-child`); and the token check
was anchored at column zero, so it silently found nothing while the CSS was still
indented from being inlined.

### What the research turned up, and what is NOT fixed

Six parallel passes over the teacher, student and admin surfaces. The guides document
behaviour honestly rather than promising things that do not happen, but these want
deciding:

1. **Report Card and Transcript are broken for roster-created students.** The student
   home passes `app.userInfo.user.id` — the auth uid — into `generateReportCard` /
   `generateTranscript`, which look the pupil up by profile id. Same id split as the
   notification bug above; `studentRecordId()` already exists for exactly this. Three
   call sites (two on the student home, one on the quarter strip). The parent and teacher
   call sites pass a profile id and are fine. **`tests/student-record-id.test.js` does not
   catch this** — it scans `student_id` filters and writes, and this is an argument.
2. **Two-click submit is undiscoverable.** Handing work in needs a second press within
   three seconds; the first press only relabels the button. Pupils will click once, see
   nothing happen, and leave. The student guide calls it out in a warning box, which is a
   documentation fix for an interface problem.
3. **The Testing Centre time limit is decorative** — no countdown, no auto-submit, and no
   proctoring of any kind. Both guides say so plainly rather than implying a timed test.
4. **`pin-login.html` is orphaned** — nothing in the repo links to it. The student guide
   teaches the 🎮 Games PIN tab instead. Delete the page or link it.
5. **"This account has not been opened yet. Ask a parent or a teacher to activate it for
   you."** is shown to every role, including staff. For a teacher the right answer is an
   administrator. `profile.user_type` is in hand two lines earlier.
6. **Password minimums disagree across four screens** — 6 on the sign-in setup modal and
   Change Password, 8 on the in-portal setup modal and parent registration. Both staff
   guides tell people to use 8+ so every route accepts it.
7. **Bulk enrolment approval behaves differently from single approval** — a different
   account status, no approval email, and no "still to do" report. The admin guide warns
   against using it for anything but a tidy-up.
8. **Approving a parent link request has no confirmation** — one click links and emails.
   So does clicking a pupil in "➕ Link Child". Both are in the admin guide's
   handle-with-care table.
9. **Reopening a class re-enrols pupils withdrawn before it closed.** The confirm text is
   technically true and practically misleading.
10. **Admins cannot moderate discussions** — the check is `user_type === 'teacher'` with
    no `|| 'admin'`, unlike everywhere else.
11. **`coach_id` is resolved two ways** — written from `user_profiles.id`, read via
    `auth_user_id` in two views and `profile.id` in a third. For any split-id user a coach
    reads as `TBD` in one place and the activity vanishes from another.
12. Smaller: editing an assignment does not refresh the list behind it (`currentClassId`
    is never set on `app`); Edit Assignment skips the due-date-within-quarter validation
    that Create enforces; the Gradebook hides unpublished assignments; saving a grade
    writes a `submitted_at` for work never submitted; ⚙️ Manage Categories discards
    unsaved grade edits without warning; the class register still saves by delete-then-
    insert, which the daily register was deliberately moved away from.

There is also a client-side escaping issue in several admin tables. It is **not**
described here or anywhere else in this repo, per the rule at the top of `CLAUDE.md` —
it has been handed over separately.

## 2026-09-20 — the four from the guides, fixed

### 1. Report Card and Transcript, for roster-created students

The student's own home passed `app.userInfo.user.id` — the auth uid — into
`generateReportCard` and `generateTranscript`, which look the pupil up by profile id.
Three call sites; both buttons did nothing at all for every pupil the school entered
before they had a login. They ask `studentRecordId()` now.

`tests/student-record-id.test.js` gains a section for the shape that hid it: the old
scan looks at `.eq('student_id', …)` and `student_id: …`, and this was neither — it was
an **argument** to a function that does its own filtering. The new check lists the
functions whose first parameter is a profile id and refuses an auth uid at any caller.

### 2. Handing work in said nothing

The two-press guard is worth keeping; the silence was not. One press relabelled the
button and, three seconds later, quietly changed it back — so a pupil pressed once, saw
the words change, walked away, and there was not even a clue left on screen to ask a
teacher about. It now asks for the second press in words underneath, counts down from
ten, and says **"Not handed in"** when the window closes rather than tidying itself away.

### 3. Approving an enrolment had three implementations

The Enrollment screen, Approve All, and Riven each had their own. They had drifted:
Approve All sent an account status the single path never sends, no approval email, and
none of the "still to do" report; Riven sent no email either. All three now go through
`_approveOneEnrollment` / `_denyOneEnrollment` — **one RPC call site in the file** — so
they cannot drift again. Approve All approves as active, names the children in its
confirmation, and reports one combined outstanding list plus anything that failed.

**A test caught something better than a bug.** `tests/account-paths-audit.test.js`
asserted the confirmation says *"nothing is emailed to the family yet"* — and that
function has always sent an enrolment-approved email. What the sentence meant was that
no **sign-in link** goes out, which is the thing people kept getting wrong. Both
confirmations now say what actually happens. Two harnesses also needed
`_approveOneEnrollment` adding, which is the closure rule in
`tests/debug-harness-closure.test.js` doing its job.

### 4. Approving a parent link request now asks

It linked a parent to a child and emailed them on **one click**, while Deny — which does
nothing but close the request — asked. That was backwards. The confirmation names both
people, says what the parent will be able to see, and repeats the already-linked warning,
which is the bit worth pausing on: two parents on one child is ordinary, and so is a
mis-click on the wrong row of a list of siblings.

### 5. Escaping, partially

Emergency contacts are typed by a family on the **public enrolment form** and read back
on a staff screen; six values on the card and five in the edit form's `value=""`
attributes went in raw. Fixed, with `tests/escape-family-input.test.js` over the
outside-the-school paths. The enrolment screens themselves were already escaped
throughout — checked, not assumed.

That is a triage, not a fix: about 356 similar lines remain, mostly staff-entered values
on staff screens. They want doing deliberately rather than by regex — some values are
meant to be markup, attribute context needs a different helper, and the admin screens
cannot be smoke-tested from here. The survey is in the **backend** repo at
`docs/CLIENT_HTML_ESCAPING.md`, because this one is a public web page.

### Still open from the entry above

Items 4–12 of the previous list: the orphaned `pin-login.html`, the sign-in message that
tells staff to ask a parent, the 6-vs-8 password minimums, reopening a class re-enrolling
withdrawn pupils, admins not being able to moderate discussions, `coach_id` read two ways,
and the smaller assignment/gradebook ones.

## 2026-09-20 — the rest of the list

### One password minimum

There were two. Registration and the in-portal setup modal wanted 8; the sign-in-page
setup modal, Change Password and `reset.html` accepted 6. So a person was told "at least
8 characters" while choosing one, and could set a six-character password an hour later
through Forgot Password. It is 8 everywhere now — lowering a minimum silently weakens
every account that later passes through the lowered door.

### The sign-in refusal names the right desk

`This account has not been opened yet. Ask a parent or a teacher to activate it for you.`
went to every role, including staff. `profile.user_type` is in hand two lines earlier:
staff are sent to an administrator, a parent to the office, a pupil to a parent or
teacher.

### Reopening a class no longer un-withdraws anyone

Closing ARCHIVES enrolments; withdrawing a pupil marks theirs REMOVED, which is somebody's
decision, often months earlier. Reopening restored both. Only archived comes back now, and
the toast says how many withdrawn pupils were left off so putting one back is a decision
rather than a discovery. The roster-restore error is surfaced instead of being a console
line — a class that is open with a roster that is not is exactly the state somebody needs
told about.

### The gradebook stopped inventing a submission time

Entering a grade for offline work upserted `submitted_at: now` when there wasn't one, so
the submissions list reported `Submitted: <today>` for a pupil who submitted nothing. It
leaves the column alone.

### Editing an assignment

Two faults. The refresh read `this.currentClassId`, which is a field on the gradebook and
grade-management objects and has never existed on `app` — so it was always undefined, the
list never redrew, and the teacher got "Assignment updated successfully!" over stale
values. `classId` is the second argument and always has been. And Edit skipped the
due-date-within-quarter check that Create enforces, so nudging a date across a boundary
silently moved the work into another quarter, or into "Unassigned to Quarter". It now asks.

### Manage Categories warns before discarding grades

It replaces the grade screen while `pendingChanges` is still held, and coming back resets
them. Switching quarter already warns for exactly this reason; this did not.

### Admins can moderate discussions

The check was `user_type === 'teacher'` with no `|| 'admin'`, unlike every other
moderation check in the file — so an admin could not remove a post in any class they did
not personally teach, which is all of them.

### One strike-decay rule

`getStudentStrikes()` applied decay; the Strikes roster counted raw rows. A pupil whose
strikes had expired showed 2/3 on the list staff scan until somebody opened their record —
and opening it was what deleted the rows, so the roster was only right about people
already looked at. Both call `strikeDecay(rows, now)`, which is pure: the roster needs a
count without deleting anything. `tests/strike-decay.test.js`, 27 assertions, four
mutations caught.

### pin-login.html was a second copy of the sign-in form

Nothing linked to it, and its error strings had already drifted from the tab's. It
forwards to `/#pin` now — a new deep link that opens the Games PIN tab and focuses the
box — so the URL keeps working and there is one implementation. Staff copy on the student
record said "For sign-in at pin-login", which is not an address anyone can be given; it
now says what to actually tell a pupil.

### coach_id is read either way

The activity editor writes it from `user_profiles.id`; three readers looked it up by
`auth_user_id`, each with its own copy of the query and a comment asserting it was an auth
uid. Those coincide for every member of staff today, which is why nobody noticed. One
helper, `coachNamesById()`, matches on either and keys the map by both — right whichever
is stored, without this repo having to read the roster to find out which.

### Smaller

`mailto:null` for a pupil with no address; `admin-strikes` missing from both valid-section
lists so a reload landed on an empty screen; `hardDeleteUserAccount` always returning to
Staff & Parents even when invoked from a pupil's hub; activating a parent from Staff &
Parents refreshing the roster's list instead of the one on screen, so the row kept saying
"No sign-in yet".

### Two tests objected, both rightly

`no-student-self-signup` pinned the old single-sentence refusal; it now checks all three
branches. `enrollment-student-id` hard-coded pin-login.html in its list of pages that must
pin a `config.js` version — it derives the list now, because a page that loads nothing is
not that check's business.

### Deliberately not done

The Testing Centre's time limit is still decorative and there is still no proctoring. A
countdown that auto-submits is a feature with a real chance of throwing away a pupil's
work, not a bug fix, and it wants deciding rather than assuming. Both guides say plainly
that the limit is not enforced.

Also untouched: the class register still saves by delete-then-insert (the daily register
was deliberately moved away from that pattern and this one should follow), the Gradebook
still hides unpublished assignments, `excuseStudent` still inserts rather than upserts,
and the two grade screens still make one RPC call per enrolled student before rendering.

## 2026-09-20 — the ones I had left

### The class register can no longer lose a lesson

It saved by deleting every row for the class/date/period and inserting the new ones. The
delete was already guarded — abort if it fails — but that covers half the window: a delete
that SUCCEEDS followed by an insert that fails leaves the lesson with no attendance at
all, having just told the teacher it saved.

Upsert is not available here; the unique index uses COALESCE for a NULL period and
`onConflict` cannot name an expression index. So the shape stays and the window is closed
by hand: the previous rows are held, and put back if the insert fails. If the restore
fails too, the teacher is told to take the register again rather than left guessing.

### Excusing upserts

It inserted unconditionally. Only offered on a row with no submission, which is why it
mostly worked — but the Gradebook writes a row the moment a grade is typed, so excusing a
pupil who was graded first collided with the unique key and showed a raw database message.
Same conflict target the Gradebook already uses. It also no longer writes `submitted_at`:
nothing was handed in.

### The Gradebook can see drafts

It filtered on `is_published` while the assignment list beside it did not, so an
unpublished assignment appeared in the list with a "0/N GRADED" badge and had no column in
the grid — the screen built for marking everything at once was the only one that could not
reach it. Drafts are shown and marked **DRAFT**, because publishing is about what the pupil
sees and never was about whether a teacher may mark.

### Four per-pupil loops, not three

`calculate_suggested_grade` and `calculate_quarter_grades` each take one enrolment, so
they cannot be batched from here — that is a server change for the other repo. But they
were awaited one at a time, so a class of 25 paid 25 round-trip latencies in series before
anything drew. `PortalUI.mapLimit(items, limit, fn)` runs them eight at a time, preserves
input order, and returns a failure rather than throwing, because every one of those loops
already had a try/catch saying it wanted the other pupils' grades regardless.

I converted three. **`tests/map-limit.test.js` found the fourth** — the Recalculate Grades
button — because it scans for the shape instead of listing the ones I happened to notice.

`mapLimit` lives on `PortalUI` in `shared/config.js`, so `config.js?v=` moved to **19** on
all four pages. A stale cached copy would throw "PortalUI.mapLimit is not a function" the
first time somebody opened a gradebook.

### The Testing Centre clock is real now

The limit was stored, printed on every card, and enforced by nothing. A number shown to a
pupil with no consequence attached is worse than no number, because they pace themselves
against it.

It counts down beside the question number, warns at five minutes and at one, and at zero
says **"Time is up"** and stops. **It does not submit.** Discarding a half-written answer
because a clock expired is a worse outcome than a test running long, and that trade is the
school's to make rather than a bug fix's. The minutes actually taken are recorded with the
submission, so running over is visible afterwards. Both guides now describe that instead of
saying the limit does nothing.

Still true, and still said plainly in the teacher guide: **nothing is proctored** — no
fullscreen lock, no tab-switch detection, no question shuffling.

### A note on method

Three of these were found by tests rather than by reading: the fourth grade loop, the
confirmation that claimed nothing was emailed, and the page that pinned a `config.js`
version it no longer loads. Assertions that scan for a SHAPE keep finding things; ones
that list what I already knew never do.

## 2026-09-21 — a subject for classes that are not a subject

Study hall, props, cover — the timetable blocks that are not a taught subject had nowhere
to go, because the class form requires a subject and every subject on the list is academic.

**The admin panel could already add subjects** and has been able to for a while:
**Admin → Settings → Subjects & Grade Bands → Edit lists**. Add, rename, delete, set
aliases, and the same for grade bands. Renaming carries every class with it, and a row
still in use cannot be deleted. That is now written up in the admin guide, because it was
easier to miss than to use.

What it could **not** do was put a subject anywhere but the five Drive groups, and that is
what actually blocked this. The group decides which top-level Drive folder a class's work
files under, so filing props under Life would have worked mechanically and been a lie.

### The client was dropping data, silently

The five group names were written out twice here — once to order the optgroups on the class
form, once to fill the group dropdown in the panel. The class form's version walked its
hard-coded five and rendered an `<optgroup>` for each, so **a subject in a sixth group was
not rendered at all**: not mis-sorted, not shown oddly, simply absent. The row would have
been in the database, the form would have looked complete, and there would have been
nothing to search for.

Both now derive the groups from the rows. The five keep their established order — the order
of the school's own START HERE document, not alphabetical chance — and anything else
follows. The next group needs no change here at all.

`tests/subject-groups.test.js`, 28 assertions, four mutations caught. The one that matters
asserts a subject in a new group is *rendered at all*.

### The other half is a migration, and it is not applied

The group list is also pinned in the database — a CHECK constraint and the save function's
own validation — so the backend repo carries a migration adding `Other`, plus the three
subjects (Study Hall, Props, Other, each with aliases so classes already typed in with
those spellings resolve without a rename).

**Applied 2026-09-21** via the Supabase CLI, after a rolled-back dry run of the same file.
Verified afterwards: six groups, the five academic ones with their counts unchanged, Other
holding exactly the three, and the resolver returning the right group for both a new
subject and one of its aliases.

One thing that looked alarming and was not: a count of classes whose subject does not
match a subject row exactly comes back non-zero. Those are legacy spellings — Computer
Science, Art, Mathematics, History, Music, Physical Education — and every one of them
resolves through its alias, which is what aliases are for. The exact-match count is simply
the wrong question.

## 2026-09-22 — pickup: the clock, and the people who do not use it

### What was already there

Dismissal has always been timestamped — to the second, server-side, and the board already
showed it. Re-ticking a child keeps the FIRST time, deliberately. There is a second
timestamp on the attendance row as well. So none of this needed a new record of when a
child left; it needed a line to measure that time against.

### Not everyone is called at pickup

The only way to say a child walks home was to leave their family number blank — and the
board reads a blank as a job not yet done. The people who needed no chasing were exactly
the ones the screen kept flagging, and a real gap hid among them.

An exemption is a positive statement now: per child on their record, or per household. An
exempt child drops out of the "Without a number" count and out of the late report, and is
still dismissed on the board as normal. Where the household is marked, the per-child
button disappears rather than offering a toggle that cannot win.

### The end-of-day time

**Admin → Settings → 🚗 Pickup**: end of day (2:45 pm), how long to hold the email (60
minutes), where it goes (learn@rivertech.me), and an off switch that stops the email
without stopping the record. Read at the moment a child is ticked, so a change takes
effect at the next pickup with no reload.

### No new holding mechanism

`rt_queue_email_coalesced` already did it: the first item opens a queued row, later items
with the same key merge into it, and the window slides but never past `created_at +
max_wait`. Setting window and max_wait to the same value turns that sliding window into a
**fixed hold from the first late child** — which is what was asked for. A second mechanism
beside it would have been a second thing to keep in step.

### The rule everything else bends to

Nothing may stop a child being dismissed. The whole notification runs in its own exception
block; if the mail queue is unhappy the dismissal still happens and a warning is logged. A
board that will not tick someone because email is broken is worse than no report.

### Two things found on the way

The queue only recognises a template prefixed `direct:` — the first draft queued rows that
would never have rendered. And the `__digest` branch in the email function was written
when there was only one kind of coalesced email: it reads `first.parentName`, groups by
`className`, and titles itself "N new assignments". **The second kind would have arrived
looking like the first.** It dispatches on `d.of` now; the assignment code is untouched.

### Verified, not assumed

Probed against the live database and rolled back: one late child gives one row with one
item; a second late child plus an exempt one gives one row with two; re-ticking adds no
line; the exempt child is dismissed but not reported. The migration is applied and the
email function is deployed and re-downloaded to confirm it took.

## Riven can move a student between cohorts (2026-09-22)

Riven could add a student to a group and take one out. It could not move one -- and
worse, it looked like it could.

### The bug this closes

`ADD_TO_GROUP`'s first pattern already matched the word **move**. Group membership is
many-to-many, so "move Ari to upper MS" added them to upper MS and **left them in lower MS**:
two registers, two morning lists, and nothing on screen saying so. You asked for a move and
got a copy.

There is now a `MOVE_GROUP` intent that outranks the add, and it does two writes -- the
join, then the leave. The confirmation names both ends. If the leave fails after the join
succeeds it says exactly that and does **not** report a move; the student is on both
registers, which is visible, rather than on none, which is not. Undo puts both lists back.

### Saying where they are leaving from is optional

"Move Ari to upper MS" reads the source off the cohorts they are actually in. In one: that is
the source, and the confirmation names it. In none: it is an add, and it says so instead of
claiming a removal. In more than one: it asks, because guessing takes a child off a
register nobody mentioned.

### Two cohorts in one sentence

`_rivenMatchGroup` reads the whole sentence, so handed both ends of a move the only honest
answer it has is "ambiguous". `_rivenMatchGroupPair` cuts the sentence at the words that
carry direction (from / out of / to / into) and asks about each side separately. It handles
the reversed order too -- "Ari is moving up to upper MS from lower MS".

The picker pin is honoured on the destination and ignored on the source. A picker fills one
slot; on a two-slot sentence honouring it on both would move a student out of the group
they are moving into.

### Found on the way, and fixed

**Every group command was reading an id off an ambiguous match.** "The middle school group"
matches two cohorts. Delete, set-meeting-days and add/remove each took `entities.groupMatch`
straight, showed a confirmation naming whichever candidate sorted first, and then wrote with
an undefined id. They ask now, with the picker that already existed.

**The cached membership went stale.** Add/remove updated the throwaway match object and left
the row behind it alone, so a second command in the same session still saw the membership
from before the first.

### No schema change

`set_student_group_members` already took the whole list and replaced it. Nothing for the
backend repo.

### How it is held

`tests/riven-groups.test.js` is 80 assertions now (was 37), running the real handler against
a stub. `debug-tools/nlp-stress.js` round 42 adds 33: the move phrasings, the adds and
removes that must **not** become moves, and the lines a cohort move must not cross --
"switch X to homeschool" is the enrolment type, "promote X to 9th grade" is the year, "move
X from lower MS math to lower MS english" is a class. Every new assertion was mutation-
tested: 16 deliberate breaks, 16 caught. One assertion survived its mutation and was
rewritten -- it matched the intent table's own `'MOVE_GROUP'` rather than the write list it
was about.

Fixtures are invented students and the school's own cohort structure, same as the rest of
the grid. No roster was read.

### Not done

No browser walk-through: this box has no Playwright and the change has no visible surface
beyond one new line in `/help`. It is held by the dry tests and the grid instead.

## The move did nothing, and it was never the move (2026-09-22, build 2026-09-22-b)

Reported straight after shipping. The sentence -- with the student renamed, the way
everything else in this repo is written -- was "Move Clementine V from Homeschool Younger
Tuesday to Homeschool Older Tuesday", and it came back offering to change their
**enrolment type** to homeschool. A different write, confidently confirmed.

Nothing was wrong with the move. Four things were wrong underneath it, and all four had
been there long before today.

### The cohort vocabulary was a hard-coded list

The gate that decides "is this sentence pointing at a cohort or a class?" carried a fixed
list of cohort words -- band vocabulary only: lower, upper, young, old, junior, middle,
elementary, high, homeschool. **Our cohorts carry a weekday.** So "tuesday" read as a word
the cohort did not supply, the gate concluded the sentence meant a class, and it stood
down *every* group command: add, remove, move, and the cohort register. Silently -- the
sentence just became a different command.

It reads the words out of the groups themselves now, so renaming a cohort keeps it true.
Both spellings, because a class match reports what it consumed as it appeared and
"non-musical" arrives hyphenated and whole.

### The enrolment type caught the fall-through

"Homeschool" is both a fee arrangement and half of six cohort names. Whenever the cohort
command stood down, SET_ENROLLMENT_TYPE was next in line. It now stands down itself when
the sentence names a cohort *to the letter* -- said bare ("switch them to homeschool") it is
still the fee arrangement, because that is a coin toss between six cohorts and one clear
arrangement.

"Change X to Homeschool Older Tuesday" and "set X to ..." are now refused rather than
answered wrongly. **Move** is the verb that does this. Adding change/set to the move verbs
was tried and put back: the destination slice runs to the end of the sentence, so "change
the due date to friday for homeschool older tuesday" would have become a cohort move.

### Two cohorts could not be named at all

`Monday Older Non-Musical` and `Monday Younger Non-Musical` have no band word in them, and
a cohort was only matchable if the sentence contained one. No sentence could reach them --
not to move into, not to take a register for, not to award anything to. They match on the
whole name now: every word of it present, and at least two words, so a one-word cohort
cannot start matching every sentence that happens to use that word.

### Naming a cohort needed the literal word "group"

"Add Clementine to Homeschool Older Tuesday" went looking for a *class* by that name.
"Take Clementine out of Homeschool Younger Tuesday" came back as a student card. Both work
now, on the condition that the side named resolves to exactly one cohort -- a half-named
band ("add them to middle school") keeps its old behaviour, because forcing a picker onto
every class enrolment would cost more than the bug.

### One regression, caught by the grid and fixed

Widening those two patterns let them steal RTC commands. "Take 5 rtc from Homeschool Older
Tuesday" has no student in it -- but if one was just discussed, the follow-up rule injects
them, and the cohort being docked 5 RTC became **a child taken off a register**. An amount
beside a cohort is an RTC command, never a membership one, and the patterns say so now.
Checked against the previous build: behaviour is identical either side.

### Worth knowing, not fixed

That follow-up rule injects the last student discussed into a sentence that names a cohort
and no person. "Take 5 rtc from Homeschool Older Tuesday" therefore lands on SUBTRACT_RTC
-- docking that one student -- rather than GROUP_RTC. It does the same on the build before
this one, so it is not new, and it is not the reported bug. It is worth a look.

### How it is held

`nlp-stress` round 43 (45 assertions) is the school's real cohort shape: weekday names, the
band-less Monday pair, and the class names that share their vocabulary -- that overlap is
exactly what the gate arbitrates. Round 42's 33 remain. 27 deliberate breaks across four
mutation passes, 27 caught; three survived first time and each one was a missing assertion
rather than dead code -- an A/B showed the smallest of the three changes 7 of 10 sentences
on its own.

Round 34 had the band vocabulary right and the SHAPE wrong: cohorts without their weekday.
That is what let this through. The fixture is the thing to keep honest.

## Pickup: filtering as you type, over the people who are here (2026-09-23)

Two screens, two mechanisms, and the difference is the whole reason this took
more than one line.

### The dismissal search asks the server

The attendance roster can filter as typed for free -- the rows are already on
the page and it just hides them. Pickup cannot: a family number is not
something the client is holding, so every search is a round trip.

So a keystroke **schedules** a lookup rather than making one. 250ms, which
makes typing a four-digit number one lookup instead of four -- and on a
database that stalls for seconds at a time, four would be four chances to
stall. The Find button is gone; Enter still searches immediately, as does
every other caller.

Two things fall out of going as-you-type that the attendance filter never has
to think about:

- **Replies come back out of order.** A slow answer for "12" can land after a
  fast one for "127" and put the wrong family on screen under the right number
  -- at a pickup gate, the wrong children. Only the newest search may write the
  results now, and the same guard covers failures, or a stale error wipes good
  results off the screen.
- **Mid-flight is not "no match".** Saying it at every keystroke, a beat before
  the answer arrives, makes a working search look broken -- and at pickup that
  is somebody deciding a child is not on the list.

### "Who is still here" has its own box

Client-side, exactly like the attendance roster, because that list is already
loaded. Name, family number or grade. The counts follow what is on screen: a
filtered view reporting the whole register's numbers is how somebody concludes
a child is missing when they are three letters away.

The shell is drawn once and the list redrawn on every keystroke and every tick,
so ticking a child off does not take the search box away from whoever is typing
in it.

### Only the children who are in today

The search used to return the whole household regardless of the register.
`rt_pickup_here_today` always had this right; the search was the half that did
not. Members now carry whether today's register has them in, and the screen
shows only those, with a line offering the rest.

**It is never hidden to the point of an empty family card.** The register may
not have been taken, it may be wrong, and a child can be in the building
without a row in it. If nobody on a family is marked in, everyone is shown and
the screen says why. Filtering them out in the database was the obvious move
and the wrong one: a presentation choice does not belong somewhere it cannot
be argued with, and an adult at the gate with an empty card and a child in
front of them has no way forward.

### Found on the way

`_refreshPickupHereList()` fell back to `_renderPickupHere()`, which calls it
straight back -- an infinite loop, not a fallback, any time the list container
was missing. There is nothing to refresh when the list is not on screen.

### How it is held

`tests/pickup-search.test.js` is new (32), `tests/pickup-here-today.test.js`
grew to 47. The existing here-today test caught the shell/list split
immediately, which is exactly what it is for; it now models both containers
rather than asserting against the one the rows left. 8 deliberate breaks, 8
caught -- including the two that matter most: the out-of-order guard and the
empty-family rule.

The schema change is in the backend repo.

## Undoing a checkout, and catching the late email (2026-09-23)

"Called today" was read-only -- a list of who has gone, with times, and no way
to take one back. That is precisely the screen somebody opens when they realise
they ticked the wrong child, so it was the one screen that could only tell them
so. It has an Undo now.

The more important half is what undo does to the **late-pickup email**. That
report is held for an hour so the afternoon arrives as one message, and that
hold is exactly the window in which the mistake gets noticed -- but the undo
only ever removed the dismissal row. The email still went out naming a child
who was collected on time, and the correction could not catch it.

Now: undoing a checkout takes that child's line out of the pending email, and
if that empties it, the email is **deleted rather than sent**. An email listing
nobody reads as a fault, and the office would have to work out which it was.

Three places can undo a checkout -- the Undo on Called today, the Undo on Here
today, and unticking the box on Dismissal -- and all three say the same
sentence, because "is it still going in the email?" must not depend on which
tab you happened to use:

- caught and trimmed: *"Checkout undone, and taken off the late-pickup email
  before it goes out."*
- caught and nobody left: *"...no email will be sent."*
- nothing to catch: *"Checkout undone."* -- and never implies an email existed.

### Matched on the id, never the name

Two children can share a name, and taking the wrong one out of the email is the
same mistake facing the other way. Queued lines carry `studentId` now. Lines
queued before this have no id and are deliberately left alone rather than
guessed at -- the hold is an hour, so they age out on their own. There were two
such lines pending when this shipped.

### Verified, not assumed

Probed against the live database and rolled back: two late children give one
queued row with two lines; undoing one leaves one line; undoing the other
deletes the row so nothing is sent; undoing a child who was never late reports
neither. Already-sent rows are untouched -- they are not a queue any more.

### A trap in this test file

`extract()` in `tests/pickup-here-today.test.js` **always** builds an
AsyncFunction, so every method it lifts returns a promise. Nine new assertions
failed identically because they were not awaited -- `JSON.stringify` of a
pending promise is `{}`. Await anything lifted in that file.

The schema change is in the backend repo.

## Teacher's Classes page is a week now (Thu Sep 24 2026)

Luke asked for it. Teachers and admins see their classes as a calendar week
view: the weekdays they teach side by side (days with nothing are left out),
bell periods running down, today's column lightly tinted. Cells use a compact
card; on a phone the grid scrolls sideways with the period column pinned. An empty period is a dashed
"+ Add class" slot that opens Create Class with that day and period filled in.
Classes with no timetable sit in "No day set" at the bottom. Students and
parents are unchanged. Code: `renderClassWeek()` in `portal/index.html`.

### Attendance outlines

Green outline + "Attendance taken" once a completed session exists in
`class_attendance_sessions` for that class, date and period; red outline +
"Attendance not taken" once the period's bell end time has passed without one.
A canceled session reads "Class canceled" with no outline. Only this week's
sessions (Monday to Sunday, local dates) are read, so the outlines start clean
every Monday with nothing to reset.

Known gap, left on purpose: the `/rt` batch `attendance` op writes
`class_attendance` rows without a session, so a register taken only that way
still shows red. Reading every mark row for every class all week would be far
more rows than one session per lesson; fix it by writing a session in that op.

Blank slots are hidden while a subject/grade/day filter is on, because an
"empty" period there may only be filtered out.

### Hiding classes, and Today / Week (Thu Sep 24 2026)

Teachers and admins can hide a class with the 🙈 button on its card (👁️ puts
it back). A "Show hidden (N)" checkbox appears next to Create New Class only
while something is hidden; ticked, hidden classes show dimmed and labeled.
The old pick-a-day dropdown is now a Today / Week switch for every role. Week
is the default; whichever a person picks is remembered.

Update, same day: hiding is per WEEKDAY now ("Algebra on Monday"), not the
whole class, and it follows the teacher to every device through a new
`user_ui_prefs` table (one settings row per person; the migration is in the
backend repo). localStorage keeps a copy so the page draws before that read
returns, and the page falls back to it if the table is missing. Today/Week is
deliberately NOT synced (Luke): it stays per device, so a phone can sit on
Today while the computer shows the week. "Show hidden" moved into the filter
row. The grid now uses each day's own bell times and shows lunch/breaks as
shaded bands between periods.

NEEDS A HAND STEP: the user_ui_prefs migration has to be pasted into the
Supabase SQL editor. Until then, hiding still works but only on one device.

The "No day set" option from the old dropdown is gone; the week view already
lists those classes under "No day set". Clear now resets subject and grade
only, since Today/Week is a view rather than a filter.

## Emergency drill roll call (2026-09-24)

A shared roll call any teacher or admin can open: **Emergency drill** on the
teacher dashboard and on the Attendance screen. Several staff tick the same
list from their own phones; the unaccounted number is the only thing shown big.

Anyone can tick any child. In an evacuation a teacher takes whoever is nearest,
not whoever is on their register, so the screen does not care whose class a
child is in. Ticking the same child twice is normal and not an error.

### The denominator is the whole problem

"Everyone marked present today" is the obvious rule and it is dangerous on its
own. A cohort whose register was not taken has no attendance entry at all, so
those children would simply not appear -- and an empty screen reads as
all-clear.

This is not hypothetical. Checked against live data at the time of day a drill
would actually happen, **nobody was marked present and 139 children were due
in**. The naive version would have shown an empty list and declared the school
safe.

So every child lands in one of three buckets and all three are on screen:

- **in** -- the register marks them present or late. Must be ticked.
- **unknown** -- due in today, no register entry. *Nobody knows whether they
  are in the building.* Counted separately, never folded into the accounted
  total, and called out in its own banner.
- **out** -- the register marks them absent. Shown, not demanded.

An unresolved unknown must never look like progress. That is the rule the whole
screen is built around.

### Three things it must never do

1. **Show a child as safe when the write did not land.** Ticks paint
   immediately -- the drill does not pause while the network does, and this
   database stalls for seconds at a time -- but a refused write puts the row
   back and says so by name, loudly. A number is not enough to act on.
2. **Let a refresh eat a tick.** The board reloads every 5s so other staff's
   ticks appear. A reload landing mid-write keeps yours; otherwise the teacher
   ticks again, or worse assumes it took.
3. **Let it be ended quietly.** Only an admin can end a drill, and ending with
   anyone still open warns with the number and records it.

"Off-site" is a separate state from "safe": confirmed *not* in the building
(went home, collected early). Both are accounted for; only one is standing in
front of somebody.

### How it is held

`tests/emergency-drill.test.js`, 43 assertions, including the registers-not-
taken case. 9 deliberate breaks, 9 caught -- among them leaving a child showing
safe after a failed write, folding unknown into the accounted total, and a
refresh overwriting an in-flight tick.

Schema and the RPCs are in the backend repo.

## A drill takes over the portal (2026-09-24)

While a drill is running it is the only thing on screen. Staff opening the
portal land on the roll call ready to tick, and anyone already inside is pulled
in within 20 seconds of one starting.

### It is a takeover, not a cage

There is one way out: **"I need something else"**. The other things a teacher
might need mid-evacuation -- a child's emergency contacts, a medical note --
live in this portal too, and locking somebody out of those would be a worse bug
than the one the takeover fixes.

Leaving swaps the roll call for a red bar that does not dismiss, and tapping it
goes back. **Stepping out is pinned to the drill you stepped out of**, so a new
drill reaches everybody, including whoever left the last one. That started as
two variables -- a boolean and an id that had to agree -- and the tests caught
them drifting; it is one variable now, and there is nothing to keep in step.

The button for everyone else says "I need something else" rather than "Close",
because closing implies the drill is over and for anyone but an admin it is not.

### Turning it off asks which it was

Admin only, and it asks **test** or **complete** -- with the number still
unaccounted for in front of the person deciding, in the page rather than a
browser confirm box. There is no default: those mean different things to
whoever reads it later and nobody remembers in a month.

### The clock

Counts up for as long as the event lasts, on its own one-second timer separate
from the 5s board refresh -- so it keeps moving even when the database is not
answering, which is also the plainest sign the screen is still live rather than
a frozen copy.

### No record kept

Asked for and then withdrawn. The live board is the working surface; who
accounted for each child and when is on it while it runs, and nothing is
written to a history.

### How it is held

71 assertions, 15 deliberate breaks, 15 caught -- including a running drill not
taking the screen, stepping out being forgotten, a new drill failing to reach
somebody who left the last one, and a failed active-check being read as "no
drill" (a stalling database must not look like all-clear).

## Staff can see their duties now (2026-09-24)

The duty rota, the "My duties" tab and a backend that lets teachers read it
were all already built. `showSection('staff-duties')` had exactly **one**
caller in the whole file, and it sat inside `renderAdminDashboard()` -- so a
tab written for teachers could only be opened by somebody who is not one.
Six of eleven teachers are on the rota; none of them could see it.

Two changes, different in kind:

**A way in.** A Staff Duties button on the staff dashboard, beside Pickup and
the drill.

**Today's duty on the dashboard itself**, which is the one that matters. The
rota screen answers "what am I on this week"; at 8am the question is "am I on
anything today", and it should be answered on the page already open rather
than somewhere you have to go. Duty name, position, time, cohort, and who you
are on with. Tapping it opens the full rota.

### Three details worth keeping

- **It says nothing on a day with no duty.** An empty "no duties today" card
  every morning is how people learn to stop reading a card, and then miss the
  morning it matters.
- **It never costs the dashboard.** Fetched after the page renders, like the
  coaching count. A thrown load or an errored rota leaves the slot untouched
  rather than rendering as "no duties" -- a database that is merely slow must
  not read as "you are free".
- **Bell-pinned duties borrow the bell.** A duty can carry a block key instead
  of a clock time, so if the bell moves the duty moves with it. The card loads
  the schedule for that reason; without it, it would print the raw key.

`day_of_week` is 1=Monday..5=Friday, which happens to agree with JS `getDay()`
on exactly those five days. At a weekend it matches nothing and the card is
empty, which is correct.

### Not done

**Nobody has checked the rota is current.** 11 assignments over 5 days for 6
staff looks plausible, but if it was set up once and never revisited then
surfacing it is worse than not. Worth a look before anyone relies on it.

24 assertions, 8 deliberate breaks, 8 caught.

## IRL shop: pick one student, then the shop (2026-09-24)

It opened with a table of every student in the school -- name, grade, balance,
Select -- and a search that filtered it. A shop serves one child at a time, so
the other hundred-odd rows were never what anybody was looking at, and on a
phone they pushed the actual work off the bottom of the screen.

Now: a combobox. Type a name, pick, and the shop actions appear. Once somebody
is chosen the picker shrinks to a single line -- name, grade, balance, Change
-- because the actions are the point from then on.

### Type, Enter, done

Three letters and Enter without ever looking at the list. Arrow keys move,
Escape closes, clicking works. Matching is on first and last together, so
"marisol o" separates two children who share a first name.

**The highlight resets on every keystroke.** Without that, arrowing down and
then typing more leaves the selection pointing at whatever now sits at that
index -- which in a shop means charging the wrong child. It is tested, and
mutation-tested.

### The list stays short

Capped at 8, and it *says* there are more ("Type to narrow -- N students")
rather than silently truncating. A truncated list that looks complete is how
somebody concludes a child is not enrolled.

### Changing student clears the form

The shop actions are wiped when the picker reopens, so a price or a custom item
left on screen cannot end up attached to the next child.

### A test lesson worth keeping

The escaping assertion was originally a regex over the file -- and passed with
the escaping stripped out, because that same `${esc(a)} ${esc(b)}` shape
appears on several other screens. It renders a name containing markup and
checks the output now. **A source-grep assertion in a 70k-line file is
matching somebody else's code more often than you think.**

32 assertions, 9 deliberate breaks, 9 caught.

## Practice Pilot: steering fixed on iPads and tablets (2026-10-01)

Report: on iPads the cursor stuck and the ship only flew one way. Three causes,
all in `games/practice-pilot.html`'s input handlers:

- **Tapping the on-screen keyboard moved the cursor.** After a tap the browser
  sends emulated mouse events, and the mouse handlers took them, so every
  answer pulled the cursor onto the keyboard and the ship flew towards the
  bottom of the screen. Mouse steering now listens to pointer events of type
  `mouse` only.
- **Typing with one hand froze the other.** A single global "touch is on the
  UI" flag meant a keyboard tap disabled the finger that was steering until it
  was lifted. Fingers are now tracked by identifier; only the one that started
  on the playfield steers. `touchcancel` is handled too.
- **A new run drifted down on its own.** The cursor started mid-screen but the
  ship sits at one third height on touch devices. It now starts on the ship.

Deliberately unchanged: lifting the steering finger still leaves the ship
cruising towards the last point at half speed, as before, so a one-handed
player can let go to type without stopping.

`debug-tools/pilot-touch-journeys.mjs` replays all of it on an emulated iPad
plus a desktop mouse run: 15 checks, all pass; the old code fails 6.

## 2026-10-02 — Math Dojo: wrong choices that gave the answer away; Mathletics feedback

**Math Dojo.** "Order from shortest to longest: ruler, paperclip, book" offered
-1, 2 and 1 beside the one choice that was a list of objects. A generator that
returns a word answer and no options got its wrong choices from
`generateDistractors(0)`. It now gets same-shape ones from
`sameShapeDistractors`: other orders for a list, swapped or sign-flipped
coordinates for a point, and nudged numbers for anything else. Two related
things were fixed in the same option tidy-up in `generateQuestion`:

- a wrong choice with the same value as the answer ("4 2/2" for 5) is dropped,
  because picking it was a correct answer marked wrong;
- two wrong choices with the same value (2/8 and 1/4) are dropped too.

Both are skipped when the question is about form (simplest form, rounding,
converting), where 4/12 beside 1/3 is the lesson.

`node debug-tools/dojo-distractor-sweep.js` (RUNS=300 for a deep pass) checks
every generator's multiple-choice board for all of this. Run it after touching
a generator.

**Mathletics.** The green/red feedback had not gone; it had been pushed below
the bottom of the window by the progress lines added above it. It now sits
under the problem, and the answer box itself flashes green or red (with a
shake when wrong), so the result is where the student is already looking.

## 2026-10-04 — Math graduation plan: 65 required core skills + four branches

The Dojo now carries a graduation plan: **65 core items every student must
complete**, and four optional branches (STEM, Business/Finance/Data,
Trades/Technical, CS/Game Math). An item is complete when every skill in it is
mastered. Branch skills unlock by their prerequisites like any other skill, so
a student can work in any branch they are ready for, several at once.

Where things live:

- `data/math_graduation_plan.json`: the plan. Each item lists the skills
  (curriculum node ids) that complete it. Built by
  `tools/build-graduation-plan.py`, which also added the 102 skills the plan
  needed to `data/math_curriculum_v2.json`.
- `node tools/compile-dojo-graph.js`: writes `MATH_CONNECTIONS`,
  `MATH_GRAPH_V2` and `MATH_PLAN` into `games/math-dojo.html` from the data.
  **Edit the JSON, then run this; never edit those three by hand.**
  `MATH_CONNECTIONS` (what unlocking walks) was hand-kept and disagreed with
  the curriculum on 288 edges. It is now generated, and `--check` fails if the
  page is out of date. The compiler refuses a plan where core needs a
  branch-only skill.
- `node tools/compile-math-graph.js`: the portal skill tree. Branch skills get
  `path_type = 'Branch'` (drawn dashed in SkillTreeViewer). The seed it writes
  to the backend repo has to be applied before the portal tree shows the new
  skills; the Dojo itself does not need it.
- Skill classes (`tools/lib/math-plan.js`, shared by both compilers): core,
  foundation, branch, enrichment (unlisted Tier 5–6), beyond (unlisted Tier
  7+, shown as "Elective").

In the Dojo: a Graduation Core panel on the home screen, a Graduation Path
screen (core solid gold and Required; each branch dashed in its own colour),
and Core / branch badges on Training Grounds cards.

Content for the 102 new skills is in the `GRADUATION PLAN CONTENT` script
blocks near the end of `math-dojo.html`, one per group, each registering via
`_addSkill`. `python debug-tools/graduation-path-journey.py` walks the path
as a student and fails if any planned skill has no lesson or questions.

### Same day: answer-checker fixes and the content landing

All 102 graduation skills now have lessons and question generators (13
`GRADUATION PLAN CONTENT` blocks). Writing them turned up answer-checker bugs
that also affected existing questions, all fixed in `AnswerInterpreter`:
`x = 8` graded right for `x = 4`; `$678,400` read as `$678`; a bare number
was accepted as cents; `-1/3` passed for `-1`; `7.5 ft` read as 5 ft; decimal
degrees were truncated; any two answers containing "square" matched; `1 3/16`
equalled `13/16`; the flat 0.0001 tolerance was too loose for small numbers.
If a student reports a typed answer newly marked wrong, this is the change to
look at first.

`tools/audit-dojo-coverage.js` and `debug-tools/typed-answer-coverage.js`
now run the graduation blocks; before, no check except the distractor sweep
and step hints could see them. `tools/dojo-skill-audit.js` and
`tools/dojo-lesson-audit.js` still read only the literal tables.

## 2026-10-05 — Math Dojo: Progress Check; Belt Test opens everything beneath

**The Belt Test is placement, not a progress measure.** It seeds itself from
what it already believes about a returning student, only ever raises skills,
and asks a different set of questions each time, so two results cannot be
compared. Jordan had been using it as a progress test; the **Progress Check**
replaces it for that:

- two questions on each core item the student is working on (up to 12),
  re-checks of up to 6 finished ones, up to 4 branch items they have started;
  each item scored secure / shaky / not yet
- changes no skill (no BKT update, no promotion): the record is the result
- saved by the host as a `math_dojo_sessions` row, `mode = 'progress_check'`.
  `skill_details` holds one `{kind:'item', skill, code, status, ...}` per item
  plus one `{kind:'summary', core_done, core_total}` with no `skill`.
  Both hosts write it (student site and portal homework); no schema change.
- teachers see the history in the student hub's Skills tab, with what moved
  since the previous check.

**Belt Test unlocking.** It opened only tiers strictly below a placement
tier computed from tier accuracy, and only one-hop prerequisites, so a student
could master most of tier 3 and find tier 1 locked. It now opens (never
credits) every tier below the highest tier with a mastered skill, and every
prerequisite at any depth of anything with evidence.

**Plot-the-point questions crashed on Submit** (Coordinate Plane): the
answer lives in `visual.data.targetPoint` and Submit read `target`. Fixed.

Harnesses: `debug-tools/progress-check-journey.py` (port 8793),
`tests/progress-check-record.test.js`.

### 2026-10-10: Progress Check covers all 65 core skills and stops at the edge

The Progress Check now walks **all 65 graduation core items, easiest first**
(by the average Dojo tier of each item's skills; plan order jumps about in
difficulty), **two questions each**, in blocks of three so an item's two
questions are never back to back. "🆕 Never seen this" marks the item not seen
and skips its other question. **After 4 items in a row that were never seen or
got both questions wrong, the check stops**: that first item is the student's
"edge", and everything after it is recorded as *not reached*, not wrong. Locked
skills are asked too (it measures, it does not gate), and a student with no
history can take it. It still changes no skill; ending it no longer runs
endSessionTracking, which would have marked every asked skill in_progress
(i.e. unlocked). Item statuses: secure / shaky / notyet / notseen / notreached;
the summary entry also carries `edge` and `reason`. Branches are not part of
it. The teacher card shows the edge per check.

### 2026-10-10: Stage 7 and the College Prep Check

Stage 7, **College & Assessment Readiness** (items 66-73), sits after the 65
core items and before the branches (`readiness` in
`data/math_graduation_plan.json`; skill class `readiness`). It is never
counted in the core 65. Five new skills fill what existing ones did not cover:
Quadratics by Square Roots, Rational Expression Arithmetic, Extraneous
Solutions, Nonlinear Function Analysis, Nonlinear Modeling (content in the
`READINESS-*` blocks). Several former STEM-branch skills (Polynomial
Operations, Function Transformations, ...) are now readiness and still count
toward their STEM items.

The **Progress Check** is the 65 core items only. The **College Prep Check**
is the extended version: the 65, then Stage 7, same edge rule, so a student
only reaches Stage 7 by getting through the core. Saved rows carry
`check_kind` ('progress' | 'college_prep') on the summary entry - not `kind`,
which is that entry's own tag (a duplicate key there briefly wiped the
summary).

### 2026-10-10: Stage 7 content and more answer-checker fixes

All five Stage 7 skills are playable (READINESS-ALGEBRA, READINESS-FUNCTIONS).
The answer checker now compares expressions in x **by value** at sample points
(`algebraicSignature`), so `2(x-1)^2` matches `2x^2-4x+2` and
`(x+3)/(x+2)` no longer passes for `(x+3)/(x-2)`; "or" lists and braced sets
compare in any order with every value checked; a bare number is accepted for
`x = c`; commas are dropped only as thousands separators; the typed-box hint no
longer reveals a number's sign or that it is one digit.

`node debug-tools/typed-wrong-answer-sweep.js` checks every typed question in
the Dojo for wrong answers being accepted. 36 groups on the old checker; 13
skills (18 question types) remain - integrals, some factored forms, two-value
comma lists, literal equations in letters other than x, a few word answers.

### 2026-10-10: every known wrong-answer hole in the Dojo checker closed

The wrong-answer sweep is at **No findings** (was 16 groups after the equation
fix). One cause behind most of them: when the exact readers could not read an
answer with an `x` in it, a last-resort reader kept only one x coefficient and
one constant, so `e^x + C` passed for `ln|x| + C`, `UX` for `GX`, `x = 12, 0`
for `x = 6, 6`. That reader is gone; such answers are now compared as written.
Alongside it:

- single expressions in lowercase letters are compared **by value**
  (`expressionsMatch`), so `(1/6)x^6 + C` still passes for `x^6/6 + C`; numbers
  only (`log(6) - log(5)`), capitals (segment names), words and units are left
  to the other readers, because there the form is the answer
- solution lists are sets of values: `x = 5 or x = 1/2` passes for
  `x = 1/2, 5`, and `x = 6` for the double root `x = 6, 6`
- a bare comma list is an **order**, no longer a set (ordering questions
  accepted any order); only braces or an "or" list of values are order-free
- angle types and shape words must be the whole answer: "brightness" contains
  "right", and "isosceles triangle" read as just "triangle"
- angles keep their direction words (clockwise vs counterclockwise), `!` stays
  as logical NOT, "number + unit" no longer swallows `1/√3` as 1, `√3/3`
  equals `1/√3`
- scientific notation needs 1 to 10 in front, and trailing zeros must match
  (significant figures)
- `generateQuestion` drops any multiple-choice option the checker counts as
  equal to the answer, so `(x+5)(x+1)` beside `(x+1)(x+5)` is no longer a
  second right choice

Pinned by `tests/answer-checker-false-accepts.test.js` (45 cases). Deliberate:
`5.70 × 10^7` is not accepted for `5.7 × 10^7` (it claims another significant
figure).

## Classes page no longer flashes the old layout on open (Mon Sep 28 2026)

Luke saw the teacher's Classes page show the old card grid for a split second
before the week appeared. Cause: the week needs `class_schedule` to lay itself
out, that was only fetched when Classes was first opened, and while it was in
flight `renderClassWeek()` deliberately drew the old grid as a stand-in.

Two changes. The timetable is now fetched at sign-in (end of
`loadTeacherData`, not awaited), so it is normally there before anyone clicks
Classes. If it is not, a "Loading your week…" spinner holds the space instead
of the old grid. Today mode gets the same guard, so it cannot briefly say "No
Classes Today" while the timetable is still on its way.

`debug-tools/classes-week-flash.mjs` drives the real page against a slow stub
and watches every paint of the classes pane. Against the old page it fails 3 of
8; re-run it after touching the Classes load path.

## Award RTC: "Apply to Present" (2026-09-25)

The class Award RTC screen had "Apply to All". It now also has **Apply to
Present**: the amount goes to everyone in the room today and 0 to everyone
else (so pressing All first and Present second does not pay the absent).

Who is present, in order:

- **The class register, once taken** (any row for today). A class that meets
  twice reads the later lesson.
- **The daily register** for a student the class register skipped, and for
  the whole class until the teacher has taken it. A line under the buttons
  says which one is in use.
- **Nobody marked = not present.** Same rule as Match Master. With nothing
  taken at all the button is off; Apply to All still works.

Late and left early count as present; absent and excused do not. Rows show
"(absent)" or "(not marked)" beside the name.

`tests/rtc-apply-present.test.js` (17 assertions, 6 mutations, 5 caught; the
sixth was equivalent code and was simplified away) and
`debug-tools/rtc-award-journey.mjs` (the three cases, end to end in Chromium).

### 2026-10-11: unmerged Claude branches swept

Four branches that were finished but never merged are now on main: Riven
"withdraw gold" (new-session-menh4m), Classes week without the flash
(vibrant-euler-v8iv9e), Award RTC "Apply to Present" (zen-wozniak-9fx7nn) and
Gold & Shop (portal-shop-gold-simplify-7di5k5). Their browser journeys
(`classes-week-flash.mjs`, `rtc-award-journey.mjs`, `gold-journeys.mjs`) have
not been run since the merge - worth one pass.

**Held: `claude/teacher-suggestion-portal-c6rm1v`** (teacher suggestion box).
It needs a backend table that was never written, and main has since gained
the bug-report queue (form, admin list, notifications, status back to the
reporter), which covers much of the same ground. Decide whether suggestions
become a type in that queue before reviving it.

### 2026-10-12: one student's version of a class assignment

A teacher can now change a class-wide assignment for one student, without
making a separate single-student assignment. In **View Submissions** every
student row has **✏️ Adjust**: their own instructions, due date and points
possible. Anything left as the class has it stays linked to the class, so
later edits to the assignment still reach that student; **Use the class
version** removes the change.

The student, their parents, the grading screens, the gradebook (a dashed cell,
out of their own points), the home dashboard's missing and due-soon lists, and
Riven all use the student's version, with an "Adjusted for …" tag. Which
quarter the work counts toward still follows the class due date, so an
extension never moves it into another quarter's grade.

The table and the server-side grade math are in the backend repo (two
migrations, applied 2026-10-12). `debug-tools/student-version-journeys.mjs`
walks it in Chromium (teacher, adjusted student, classmate, parent; 27 checks).

### 2026-10-12: expected late arrivals and early pickups

The office (or any staff member) can record that a student will arrive late
or leave early on a date, with the time: **Attendance → ⏰ Late Arrivals &
Early Pickups → + Add**, or tell Riven: "Alex is being picked up at 1:45
Thursday", "Alex is arriving late at 9:05 today", "Alex won't be in until
10:30 tomorrow". Riven shows which classes it touches before saving.

It is a plan, never a mark. Each class register for that day flags the
student, going by the bell schedule: "Expected to arrive late, about 9:05",
"Expected to leave early, at 1:45", or "expected to miss this class" when
the time is before or after the whole class. The daily register shows a line
under the name too. A second time for the same day replaces the first.

Riven checks this before its "picked up" command, so a planned pickup can no
longer dismiss a child on the spot. `debug-tools/late-early-commands.js` (428
phrasings, including the ones that must NOT become plans) and
`debug-tools/late-early-journeys.mjs` (Chromium, 17 checks) cover it. The
table is in the backend repo (applied 2026-10-12).

Not done: parents cannot report a late arrival or early pickup themselves
yet (they can report absences), and students/parents do not see these plans
anywhere in the portal.

### 2026-10-12: parents report late arrivals and early pickups

Parents have a **⏰ Late Arrival / Early Pickup** button beside "Report an
Absence" (and a link to it from the absence form). They pick the child,
late or early, the day and the time, and an optional reason. It goes
through the same backend function the staff form now uses: it checks the
parent is linked to the child, keeps the time inside the school day and the
date not in the past, and when a parent sends it, tells the admins and the
teachers of that child's classes on that weekday (Notifications).

The form lists what is already down for their children, including the
school's own entries, and lets a parent withdraw only the ones they entered.
The office panel marks parent entries "reported by a parent". Riven's staff
command is unchanged. `debug-tools/late-early-journeys.mjs` now walks the
parent side too (24 checks).

### 2026-10-12: Testing Center grades count question points and always reach the class

A teacher re-sent the February report (points defaulting to 10, 9/10 showing
as 900%, three students stuck on "pending"). Those three were fixed in
February (`bd6ba4a`, `fd6dbc5`) and still hold. What was still wrong:

- **Question points were ignored in the score.** Multiple choice was scored
  by counting questions, and the final score averaged multiple choice and
  written answers by how many questions each had, so a 10-point essay
  weighed the same as a 1-point question. Both are now points earned over
  points possible. Submissions already handed in keep their stored
  multiple-choice percentage.
- **A typed score could exceed the question.** It is now held between 0 and
  the question's points, and half points are kept.
- **The class assignment was made only when the Testing Center sat inside
  the portal** (a message asked the portal to make it). Opened on its own, a
  test got no gradebook entry and grades had nowhere to go. The Testing
  Center now makes and links it itself, at assigning and, for older tests,
  at grading. The portal's handler skips a test that is already linked.
- **A student's own version of the assignment** now sets the points the test
  converts to.
- If a grade does not reach the gradebook, the teacher's toast says so.

In the class, a test's assignment now says it fills in from the Testing
Center, rather than showing as an "Offline Assignment".
`tests/testing-center-grades.test.js` (22 checks) runs the real functions
against an in-memory database.

### 2026-10-14: Fright Space in the games section

`games/fright-space/` is a new game: Jordan's 2019 Full Sail game, remade on his
DensaRender engine and built for the web (WebGPU). It is a generated build, not
hand-written: rebuild it from the `fright-space` repo (`tools/web_build.sh`, then
`tools/portal_package.py <engine> <game> games/fright-space`) rather than editing the
files here. About 29 MB, the largest file the 11.6 MB `.wasm` module.

- The card and the `gameConfig` entry in `index.html` point at
  `games/fright-space/web/fright-space.html`. The page ignores the `userId` the
  portal adds; it keeps no scores and talks to nothing.
- It needs WebGPU. A device without it gets a plain "this device can't run Fright
  Space" message instead of a black box. It has not yet been tried on a school
  Chromebook; opening `webgpureport.org` on one says whether WebGPU is there.
- `node debug-tools/fright-space-journey.mjs` (with `python -m http.server 8780`
  running) walks it inside the same iframe sandbox the portal uses, through
  `debug-tools/fright-space-host.html`: the menu, Play, level 1, walking. Its
  screenshot can show a stale frame in headless Chrome; the checks read the game's
  own log instead.

### 2026-10-15: Belt Test was placing middle schoolers at K-1

Students who answered nearly every question right were given belt 1. The cause
was old saved skill rows: a skill only unlocked earlier is saved with the
default score of 5%, and the Belt Test started each skill's belief from whatever
was saved, trusted or not. From 5%, a right answer barely moved it, the level
rule read it as a miss, and the level fell to the bottom. Each such result
unlocked more Tier 1 skills at 5%, so a retake was no better.

- A saved score now shapes the test only when it has trusted evidence behind
  it (a recent Belt Test, Hole Check or labelled practice).
- The Belt Test now opens two tiers under the chosen level and climbs: each
  right answer steps it up a tier (Middle School asks a Tier 4 question first,
  then 5, 6, 7). The chosen level still sets the starting belief, so a right
  answer on the way up counts.
- A question whose generator lands on a skill already known is skipped for
  another candidate instead of asking a practised skill again.

Students who were given belt 1 should simply retake the Belt Test; nothing in
the database needs clearing. `tests/belt-test-diagnostic.test.js` has a check
for the old-rows case, and `debug-tools/belt-test-sim.mjs` passes.

Follow-up the same day: the Belt Test results saved by the buggy sittings
(right answers stored low) were dated after the cutoff the tests trust, so a
retake or Hole Check on the same device would have read them as misses. The
cutoff for trusting saved Belt Test results is now 16:55 UTC on 2026-10-15,
after the fix went live. Results from before it are simply not used.

## 2026-10-15: Match Master on a past day's register

Reported: on a previous day's class register, Match Master copied the current day's marks. The button
now carries the date and period of the register it sits on and asks for that day's register again
when pressed, instead of reusing whatever the screen loaded last (which belongs to whichever load
finished last, and misses marks the office made after the register opened). If that fetch fails,
it only falls back to the loaded copy when that copy is of the same day; otherwise it changes nothing
and says so. Painting the rows is now `_applyMasterToClassRows`; `tests/class-match-master.test.js`
covers both halves.

## 2026-10-21: Parent guide rewritten simple, and linked where parents land

`/parents/` is rewritten for a parent skimming on a phone: four "start here" cards,
then an "I want to…" table, then short numbered steps per task, then a help table.
Same facts as before (checked label by label against the portal), half the words,
US spelling. The long explanations of why things work as they do are gone; the
admin guide still has those.

A signed-in parent could only reach the guide from the Portal's Quick Actions. Now also:
- the root dashboard: a **📖 Parent Guide** button under Quick Actions, and a
  "How to link your child" link on the **No Children Linked** card (to `/parents/#link`);
- the Portal home's own no-children message;
- **👤 Profile → Account Actions → 📖 How-to Guide**, for every role (it opens
  `guidePathForMe()`, so students get the student guide, and so on).

The page-specific CSS for the start-here cards lives in `guides/guide.css` (the guides
test forbids inline style blocks); its cache-buster is now `?v=2` on all five guides.

## 2026-10-22: Riven plans for several students, and "and <name>" follow-ups

Two reports from one Riven session, both now work (build `2026-10-22·a`):

- **"<first> and <first> <surname> will be picked up at 11:15 today"** planned
  only the second child. Late-arrival / early-pickup and planned-absence plans
  now take every student the sentence names: one question listing what each
  child's classes are affected, one row each, one undo for the lot. A lone
  first name paired with a full name borrows that surname, so it is the
  sibling and not whichever student with that first name sorts first.
- **"And <name>"** (also "<name> too", "same for <name>", "also <name>",
  "<name> as well") straight after a plan repeats that plan for them: same
  time, day and reason. Only names may follow the lead-in; a new time, verb
  or day is its own instruction. The plan is forgotten as soon as any other
  command runs, and after 15 minutes. If the earlier plan was still waiting
  for a yes, the follow-up asks about both students together, so nobody is
  dropped when the follow-up sets it aside.

Grid cases are in `debug-tools/late-early-commands.js`; the executors and their
writes are in `tests/riven-plan-several.test.js`. Seven harnesses gained
`_rivenPlanFollowUp` in their method lists because `_matchIntent` calls it.

## 2026-10-22 (later): follow-ups and several students, for every Riven action

Generalises the entry above, which only covered the late/early and absence plans.
Riven build `2026-10-22·b`.

- **Follow-ups, any action about a student.** Right after such a command, a line
  that is a lead-in plus names and nothing else ("and Noah", "Noah too", "same
  for Noah", "also Noah", "what about Noah", "do the same for Noah", "Noah as
  well") runs that command again for them. It reuses the first command's parsed
  details (amount, class, time, day, note text) and only swaps the students
  (`_rivenTakeFollowUp`). Chains work ("and Noah" then "and Clementine"). It is
  forgotten as soon as anything else is asked, and after 15 minutes. Commands
  with two people in different roles (transfers, comparisons, parent links,
  renames) are never repeated this way. If the earlier command was still waiting
  for a yes, the follow-up includes its students too.
- **Several students, any action about one.** Actions whose executor takes one
  student now run once per named student (`_rivenForEachStudent`). Whatever
  each run would ask to confirm becomes ONE question, and their undos become ONE
  undo, which survives a reload as a `group` entry when every part would.
  Executors that already take a list keep doing so. The two lists are
  `_rivenPerStudentIntents` and `_rivenManyStudentIntents`; a new student
  action belongs in one of them.
- The older "what about X" reuse for reads and RELAY_ACTION's text
  substitution are still there as fallbacks when there is no recent command.
- "regenerate pins for A and B" now reaches REGENERATE_PIN (plural "pins").

Tests: `tests/riven-follow-up.test.js` (33). Still loose, and older than this
change: "show the parents of Willow" goes to the student card even for one student.

## 2026-10-22 (later still): a list of names, then the action

"for Noah, Steve, James and Tina do x" (build `2026-10-22·c`). Most list shapes
already worked through the comma/and chain extractor; three did not, now fixed:

- **Plans with a list** ("for A, B, C and D: pickup at 1:45 today", "... out
  monday"). The whole-sentence name lookup comes back ambiguous for a list, and
  the late/early and absence gates refused an ambiguous student, so the plan
  fell through. "A, B, C, D - picked up at 1:45 today" even fell to
  MARK_PICKED_UP, which dismisses them now. Both gates now accept a resolved
  list (`entities.students`).
- **Names and an amount with no verb** ("Willow 5 rtc", "A, B, C: 5 rtc each",
  "5 rtc each for A and B") went to the student card, even for one student. A
  new ADD_RTC pattern takes that shape, but not when the sentence says what
  someone has, needs, owes or spent, takes RTC away, or reports speech
  (frontdoor-precision caught "dock ari 3 rtc" and "clementine says i gave her
  5 rtc" on the first try).

Cases are in `tests/riven-follow-up.test.js` (now 49).

## 2026-10-22: an assignment's RTC reward is editable until the first grade, then locked

It had not been fixed. The amount could not be changed from Edit Assignment at
all (no field), and Riven's `/rt edit_assignment` could change it at any time,
including after students had been paid at the old amount.

- **Edit Assignment** now has the Max RTC Reward field (not for info posts). It
  is editable until any submission is graded. After that it shows 🔒 with how
  many students were already graded and paid, and is not sent on save. If the
  count can't be read, it stays locked rather than guessing. If someone is
  graded while the window is open, the save is refused, the field locks back at
  the old amount, and pressing Save again keeps the other changes.
- **`/rt edit_assignment`** refuses an `rtc_reward` change on a graded
  assignment at the planning stage (`rtc_locked`).
- **The database** refuses the change too: backend migration
  `rtc_reward_locks_after_first_grade` (with a test), applied to Supabase
  2026-10-22 from the CLI.

Journey: `debug-tools/assignment-rtc-lock-journey.py` (three cases, ALL OK).

## 2026-10-22: Calculator Fluency writes the square key as [x²]

Reported: a question asked what "4 + 3 x² =" gives, with numbers as answers,
but that "can't be evaluated". It meant the keys 4, +, 3, then the x² (square)
key, which gives 4 + 9 = 13. Written without anything marking it as a key,
"3 x²" reads as the algebra 3x², which has no value while x is unknown.

Every mention of the square key in Calculator Fluency (lesson, worked example,
key points, mistakes, generator) is now **[x²]**, and any question that presses it
says "[x²] is the square key". The algebra skills elsewhere keep x² as they are.
`tests/dojo-calculator-keys.test.js` generates 3,000 questions and checks no
bare x² key is left (4 of its 6 checks fail on the old page).

## 2026-10-22: Math Dojo sweep for questions that read two ways

After the [x²] report, every generator and lesson was swept for the same kind of
problem: a scan of ~19,000 generated questions, then a read of ~8 questions plus the
lesson for each of the 376 skills. Every marked answer checked out. These were real and
are fixed:

- **Two right answers:** Proportions (3 of 4 setups solved correctly), Types of Lines
  ("intersecting" for a plus sign; now "intersecting (not at a right angle)"),
  Shapes/Classifying Objects (rectangle offered against a square; the soccer-ball
  patch), rounding ("9.420" beside "9.42"), Comparing Lengths (eraser vs paperclip).
- **No direction or missing information:** the scale-factor questions in Similar
  Figures and Similarity now say "from small to large"; the survey question says who
  the survey is about; Arc Length and Sector Area say "π ≈ 3.14, nearest hundredth"
  and round in whole hundredths (2.355 came out 2.35 in one and 2.36 in the other);
  the tank question said "holds 80 L" with an answer above 80; the cylinder surface
  area used the true π against "use 3.14".
- **Notation:** "∫3^5 3x²" (now ∫₃^5), "7/2x^2" and "y = 3/2x" (now bracketed),
  "d/dx(3x + 6)^4" (now d/dx[…]), "x − 4/(x + 4)" (fraction first), "log₍5₎(25)"
  (now log₅), "3√(3x)" (now 3·√), "√x + 3" (now √(x) + 3), "6÷3 / 15÷3" in a lesson.
- **Wording:** the cake "eat 2/4 of it" (of the whole), atan2 "returning" 2π, ε-δ
  without "0 <", the levels-off questions (measured after the additions), "save -90
  gold", the Composing Shapes goal problem, area vs perimeter "which NUMBER".
- Floating-point junk in options (0.8699999999999999 and similar) in six skills.

`tests/dojo-ambiguity.test.js` runs every generator 150 times and checks each class
above (7 of its 8 checks fail on the old page). The checker accepts the old
unbracketed typings as well, so no student is marked down by the change.

Left alone on purpose: the caret in Exponents and Scientific Notation (10^4) is
unambiguous and is how students type it; Polynomials mixing x² and x^2; volume
questions without a stated rounding (multiple choice, the right one is plain).

## 2026-10-22: the skill-merge backend changes are applied

Jordan approved, and both backend changes for the merged Math Dojo skills are now live:
the regenerated curriculum seed (the portal skill tree now matches the graduation
plan), then the merge of the eight retired skills. The progress rows saved under those
eight old titles were folded into the skill that replaced each one (stronger state
kept, practice added together). The retired skills are gone from the homework picker
and class grid. Checked by totals only: no rows remain under the old titles, and the
first-mastery reward was back on afterwards.

## 2026-10-23: email sends retry when the connection drops

An admin got "Failed to send attendance_alert email to … : Failed to send a request to the
Edge Function". That message means the browser's request never got an answer back — a
dropped connection, not the email sender refusing. It was one send in a batch of nine; the
ones seconds either side went through. Nothing retried it, so that one alert email was lost
(the in-app notification still arrived).

`sendEmailWithTracking` in `portal/index.html` now tries that one error twice more (2 s, then
4 s later) before logging a failure and alerting admins. Any other error is a real answer
from the sender and is not retried. Trade-off, chosen on purpose: if the request did arrive
and only the reply was lost, someone may get the email twice.

## 2026-10-23: attendance and grade emails are combined

Attendance alerts and "assignment graded" emails now go through the same hold-and-combine
queue that new-assignment emails already used: the first one waits 10 minutes, each new one
in that time joins it and restarts the wait (capped at an hour from the first), and the
person gets one email listing everything. Combined per recipient, whoever marked or graded
it. If a student's status or a grade changes inside the hold, the email shows the final one.
The change is in the backend email function (deployed); the portal now also sends the
student's id with an attendance alert so two students with the same name stay two lines.

## 2026-10-26: teachers can see who is away, late or leaving early

Planned absences and planned late arrivals / early pickups were only listed on the admin
Attendance screen, so teachers had no way to see them before the day's register flagged the
student. The staff home screen (teachers and admins) now has a read-only "Coming up" card:
the next two weeks, one list per school day, an absence repeated on every day it covers,
weekends skipped. Adding and removing still happens on the Attendance screen or through
Riven; admins get a Manage button to it. No backend change - staff could already read both.
Test: `tests/coming-up-card.test.js`.

## 2026-10-26: Riven's briefing names today's attendance notes

The briefing ("anything I should know?", the 📋 Briefing button, and the automatic one on
opening Riven) now has a "Today's attendance notes" section near the top: who the office was
told is away today, then late arrivals and early pickups in clock order, with the reason.
A teacher's briefing lists only their own classes' students; the school-wide one lists
everyone. Built from `_rivenBriefingTodayPlans`; test `tests/riven-briefing-today-plans.test.js`.
RIVEN_BUILD 2026-10-26·a.

## 2026-10-26: briefing only nags about registers for classes that have started

"Attendance not yet taken today" in Riven's briefing used to list every class on today's
schedule without a register, so at 8am it named the afternoon classes too. It now lists a
class only once the bell start of its earliest period today has passed. A class whose time
the bell schedule can't give stays in the list (asked about once beats silently dropped).
`_rivenClassesStarted`; covered in `tests/riven-briefing-today-plans.test.js`.
RIVEN_BUILD 2026-10-26·b.

## 2026-10-26: staff home card shows today only

The away / late / early-pickup card on the staff home screen now shows today's entries only
("Nobody is expected … today" when there are none), with a "Show the next two weeks (N more)"
button that opens the rest in place. Admins keep the Manage button to the Attendance screen.

## 2026-10-26: briefing no longer counts students who haven't practised

Jordan asked for the "💤 N students haven't practised in 7 days" line to come out of Riven's
briefing. Removed from `_rivenBriefingPractice` only: the class briefing ("how is my class
doing") still shows it, and "who hasn't practised this week" still answers it. Tests updated
(`tests/riven-practice.test.js`, `debug-tools/riven-practice-journey.py`). RIVEN_BUILD 2026-10-26·c.

## 2026-10-26: Workbook Pages assignments (auto-graded)

New assignment type in Create Assignment: **📖 Workbook Pages (auto-graded)**. The teacher sets
each student's pages; the student turns in the pages they did ("Pgs 27-30") and the grade is
given the moment they turn it in.

- **Per student, carried on.** "Carries on from" defaults to the class's latest Pages
  assignment. Each student starts one page after that assignment's last *target* page (not
  what they turned in), so a student who fell behind is still measured against where they
  should be. Their page count carries on too, and every start and count can be changed for
  this assignment. A student new to the series is left blank and must be filled in.
- **Grading:** how many of the student's pages are missing from what they typed. 0 = A+,
  1 = B, 2 = C, 3 = D, 4+ = F. Late (by the student's own due date, on the server's clock) is
  one letter lower: A+ to B+, B to C, C to D, D to F. The student's feedback says which pages
  were due, what they turned in and what is missing.
- **Teacher override:** grade it on the grading screen as usual. Anything the reader cannot
  understand ("finished them all", a backwards range) is left ungraded for the teacher.
- **Changing one student's pages later:** the existing "Adjust for <student>" editor now has
  First page / Pages fields on a Pages assignment. It does not regrade a turn-in already graded.
- Students see their pages as a 📖 badge and in the turn-in box, and get their grade in the
  confirmation. The database side is in the backend repo (Workbook Pages migration, with a
  test). Portal test: `tests/workbook-pages.test.js`.

## 2026-10-26: Riven sets a student's workbook pages

"set noah's pages to 31-34", "noah does 5 pages", "noah starts on page 40", optionally naming
the assignment ("... on workbook week 9"). With no assignment named it uses the student's newest
Pages assignment in a class you teach, and the confirmation names it (and the class) so a wrong
pick shows before anything changes. Whatever the sentence leaves out comes from the student's
current pages there, or for a student with none yet, from where they finished on the assignment
it carries on from. A grade already given is left alone and the confirmation says so. Undo puts
the old pages back. Writes the same per-student row as the Adjust editor. RIVEN_BUILD
`2026-10-26·d`. Test: `tests/riven-set-pages.test.js`; phrasings in `debug-tools/nlp-stress.js`.

## 2026-10-27: real coin pictures in Math Dojo and Wasteland

The Money lessons (counting coins, making change) and Wasteland's coin puzzle drew coins as
coloured discs with "1¢" printed on them. They now use real photos of US coins and the dollar
bill, in `games/img/money/`, at real relative sizes. With labels on, the value sits under the
coin; with them off, the student only has the coin. All public domain, sources in
`games/img/money/CREDITS.md`. The nickel is the 2004 Jefferson design: the current nickel's
photo is fair use, not free.

Local preview gotcha: Python's http.server on Windows serves `.webp` as text/html, so the
images don't load there. GitHub Pages serves them correctly.

## 2026-10-27: Math Dojo shape questions no longer answer themselves

"A pyramid in Egypt is shaped like a...?" (answer: square pyramid) named its own answer, and so
did "ice cream cone", "traffic cone", "Rubik's cube", "square of a checkerboard", "square
cracker" and "triangle ruler". Items that are not really the shape went too: water bottle,
funnel, teepee, rooftop, tissue box, candle, umbrella top, pencil end, ring, brick. Square
pyramid is no longer a real-world answer at all (no everyday object without "pyramid" in its
name). This covered the 3D Shapes, Shapes and Classifying Objects skills.
`debug-tools/dojo-distractor-sweep.js` now flags any "shaped like / looks most like / shape
group" question whose object contains its answer.

## 2026-10-27: "Fill in grades" on an assignment

The submissions list (📋 View Submissions) has a 🖊️ Fill in grades button when anyone still has
no grade. It gives every student with nothing at all the same grade, F by default. Students
who turned work in that hasn't been graded are only included if the teacher ticks the box.
Graded and excused students are never changed. F is 0 points; any other letter is the middle
of its band, out of that student's own points. Rows are written like a Gradebook-typed grade
(no made-up hand-in time), so the list now says "Graded with no submission" for a row that
has no `submitted_at` instead of showing a 1970 date. Students and parents are notified as
for one-by-one grading, unless that box is unticked. Test: `tests/fill-in-grades.test.js`.

## 2026-10-28: late passes can be spent on an assignment

A privilege can now be marked as a 🎟️ **late pass** in the RTC privileges catalog (the
existing Flexible Due Date Pass is one). A late pass doesn't expire after a day: it is kept
until the student spends it, and students can hold several. On an overdue assignment the
turn-in screen offers "Use a late pass (you have N)". Work already handed in late gets a
"Use a late pass on this" button. Spending one marks the submission "🎟️ Late pass used",
which the teacher sees on the submissions list in place of "Submitted late". It also stops
Workbook Pages from dropping a letter for lateness. Each assignment has "Late passes allowed"
(new and edit forms), ticked by default. The rules for when a pass can be spent live in the
backend repo, which has its own test. Here: `tests/late-pass.test.js`.

## 2026-10-28: Math Dojo "halves of a square" question has one answer again

Composing Shapes asked what the 2 triangles from a square cut corner to corner make when "put
back together". The answer was square, with "triangle" offered as wrong, but the two halves
also make a bigger triangle (or a parallelogram) depending on which sides meet. The question
now says "along the cut" (square). A second question joins them "on a short side with their
square corners side by side (◢◣)" (triangle). The lesson shows all three arrangements.
`tests/dojo-generator-content.test.js` checks that these questions always say which sides are
joined.

## 2026-10-28: Resubmissions are flagged for the teacher

Students can now hand in graded work again ("🔁 Resubmit" on the graded view, or "📤 Turn in
work" on a grade given with nothing handed in, such as a Fill in grades F). The old grade stays
until the teacher grades it again. On the teacher's submissions list the row shows
"🔁 Resubmitted - review grade", and there is a filter for those rows. The View and Grade
dialogs say the current grade is for the earlier work. Grading it again clears the flag. Tests
and offline assignments don't offer Resubmit. The database records when a student resubmitted,
and the page never sets it; that change is in the backend repo with its own test. Here:
`tests/resubmit-flag.test.js`.

## 2026-10-28: Riven announces to targeted groups

"announce" now takes an audience as well as a class:
- **Who:** students (the default), parents, families (students and parents), staff, teachers, everyone.
- **Where:** one class, "all Math classes" or "English and math", a year group ("young middle parents"), grades ("7th grade", "grades 6-8"), "my students" (every class you teach), or the whole school.
- **Email:** "email all parents: …" or "… and email it" sends an email too. The confirmation says how many addresses, and that emails can't be unsent.

It also understands "tell the 7th grade parents that…" and "let the staff know…". Teachers can reach the students and parents of their own classes. Year groups, grades, staff and the whole school are admin only. Grade targeting only finds students whose profile has a grade level set.

Two fixes came with this:
- **Parent targeting works now.** The 📢 Send Announcement tool's "All Parents" with a grade or class filter, and Riven's "message Ari's parents", read a table that doesn't exist, so they never found a parent. Both use the real parent links now. The 📢 tool and Riven share one sender.
- **Riven's "undo" really pulls an announcement back.** A plain delete by the sender removed nothing and gave no error. Undo now goes through the database (backend repo) for the sender's own announcements from the last day, and says so if nothing could be removed.

Tests: `tests/riven-announce.test.js`. New phrasings are in `debug-tools/frontdoor-precision.js`.

## 2026-10-29: An announcement's message is no longer read as a command

"Tell my students that you can also purchase late passes…" was routed to buying an item, because
Riven read the whole sentence, message included. Now a sentence that opens like an announcement
("tell my students that…", "let the staff know…", "announce to Math: …", "email all parents: …",
"tell my students the test is Friday") goes straight to the announcement command, and only the
part before the message is searched for classes, groups and names. So "announce to everyone: Math
is cancelled" goes to everyone, not the Math class, and a time like "3:15" in the message is not
taken for a colon. It still asks for confirmation with the count before sending.

The split is `_rivenAnnounceSplit`. The harnesses that copy Riven's methods out of the page list it
next to `_extractEntities`. Tests: `tests/riven-announce.test.js`, with the routing cases in
`debug-tools/frontdoor-precision.js`.

## 2026-10-29: Announcements reach "activated" accounts again

Both the 📢 Send Announcement tool and Riven's announce only sent to accounts whose status was
"active". The portal marks working accounts "activated" (or "inactive"), so every announcement
found nobody: the 📢 tool said "No users found" and Riven said "There's nobody to send that to".
Nothing had gone out through either since April. Both now send to every account that is not
"inactive". The announce test's database stub applies the page's real filter with the real status
values, so a mismatch like this fails the test.

## 2026-10-29: Sending an announcement no longer fails with a security error

The shared announcement sender asked for the new notifications back after inserting them, to keep
their ids for undo. A sender may create other people's notifications but not read them, so the
whole send failed with "new row violates row-level security policy". The page now makes the ids
itself and doesn't read anything back. The test stub behaves the same way, so asking for the rows
back fails the test.

## 2026-10-29: Students see when a class is canceled

When a teacher cancels a session (the register's Cancel, or Riven's "cancel math today"), the
student now sees it:
- **Home:** a "🚫 Class canceled" card at the top lists their classes canceled from today through
  the next week, with the teacher's reason and the period when there is one. With nothing canceled
  there is no card.
- **Class cards:** a "CANCELED TODAY" badge when it is today, and a "🚫 Canceled Mon, Nov 2 ·
  reason" line for any day this week.

Putting the class back on removes it. Students whose profile was created before they had a login
couldn't read their classes' cancellations at all; that was fixed in the backend repo, with its
own test. Parents can now read them too, but no parent page shows them yet. Here:
`tests/student-cancellations.test.js`.

### 2026-10-29 · Date of birth is edited on the Student Hub's Profile tab

Admins couldn't find where to change a student's birthday: it was only under Records → Contact
Info, not with the name and grade level. It is now on Profile, next to grade level, and like those
fields it is editable by admins and shown but locked for teachers. Records → Contact Info still
shows it, read-only, with a pointer to Profile, and that form no longer saves it, so there is one
place to change it. Riven's "set his date of birth to …" is unchanged. Here:
`tests/student-hub-record-gate.test.js`.

### 2026-10-30 · Report cards are the same card whoever prints them

Every Report Card button (admin Reports, the student's dashboard, a parent's, the Student Hub,
Riven) already ran the same code, but two things made the result depend on who pressed it:

- **The admin's setup for a student** (classes left off, classes linked or renamed for a mid-year
  switch) and **the column choice** were remembered only in the admin's own browser. They are now
  saved for the school, so every card for that student uses them. Options set up earlier in an
  admin's browser are copied up the next time that admin opens Reports; anything already saved
  wins.
- **Closed classes** carrying earlier quarters' grades dropped off students' and parents' cards
  while the admin's card showed them. Fixed in the backend repo, with its own test.

Here: `tests/report-card-same-for-everyone.test.js` prints one invented student's card from the
admin panel and from the other buttons and checks they match.

### 2026-10-30 · Report card check (Reports, and Riven)

Admins have a **🩺 Check report cards** button in Reports, next to Report Card. It builds every
enrolled student's card with the same code that prints it, then lists:

- **Missing grades, by class and teacher.** A quarter that has ended with a blank cell on the card.
  A class is expected to have a grade from the quarter the student joined it, up to the card's
  quarter; a class they have since left, only up to its last graded quarter. A quarter counts as
  due from its last day. Before that it is listed apart as "not entered yet", since that is normal.
- **Cards that print wrong:** no birthday or grade level, a class on the record twice, a class
  left with no grades at all, or the admin's report card setup no longer fitting (a link to a class
  they are no longer in, a link across subjects, a renamed class with nothing linked into it).
- **School year problems** that spoil every card: no current quarter, quarters that do not read as
  Q1 to Q4 or read as the same one, a quarter with no end date.

Riven runs the same check: "check report cards", "are report cards ready", "what grades are
missing", or "is anything missing from noah's report card" for one student. Admin-only.

To make the check use the printing code, `generateReportCard` was split into
`_loadReportCardYear`, `_loadReportCardInputs` and `_buildReportCardData`; the card itself is
unchanged. Tests: `tests/report-card-check.test.js`, with the Riven phrasings in
`debug-tools/nlp-stress.js`.

### 2026-10-30 · Switching quarters keeps the grades already saved

Setting a new current quarter used to save the outgoing quarter's grades in a way that replaced
grades teachers had already saved for it (often with blanks). Fixed in the backend repo, with its
own test: a saved grade is never replaced now, only gaps are filled. Worth knowing for the end of
a quarter: the 📸 Snapshot button on a quarter calculates every enrolment's grade from graded work;
run it, then the report card check, then switch.

### 2026-10-30 · A quarter's Snapshot button says what failed

It sent every enrolment's grade calculation at once (about 1,900 requests), roughly a quarter were
dropped on the way, and it only said "534 failed". Every one succeeds on the server when sent at a
normal rate. It now sends six at a time, retries anything that fails twice more, and lists what is
still left by class, student and reason, with a button to try just those again.
`tests/quarter-snapshot.test.js`.

### 2026-10-30 · Testing Center: a teacher's tests showed 0 submitted

A teacher's test showed "0 assigned, 0 submitted" with all 18 submissions safe in the database. The
dashboard loaded every answer and question grade of every test at once (about 4 of the database's 8
seconds for 24 tests), and on a busy moment the whole load failed; the class lists were only asked
for after it, so "assigned" went to 0 too. The dashboard now loads only what it counts (about a
quarter of a second), tries twice and says so if it still fails, asks for the classes regardless,
and the grading form refuses to open on a submission whose answers never loaded.
`tests/testing-center-load.test.js`.

### 2026-10-30 · Testing Center: archive and reuse tests

Each test card now has **Archive** and **Reuse**. Archiving hides a test from the teacher's list and
from students (who only ever see active tests); its submissions and grades are kept, and archived
tests sit behind "Show archived tests (N)" with **Unarchive** (back as a draft) and **Reuse**. When
a teacher has tests from before this school year (1 August), a banner offers to archive them all
at once. **Reuse** makes a new draft with the same questions, answers and points - no students, no
submissions - and opens it in the editor to rename and then Assign. The editor's Status menu has
"Archived" too, so editing an archived test no longer flips it to Draft.
`tests/testing-center-archive.test.js`.

### 2026-10-30 · Export a class's grades (Manage Grades)

Manage Grades has a **📊 Export grades** button by the close button. It downloads a spreadsheet
(CSV) of the quarter on screen: one row per student in the class, one column per assignment due
in that quarter (points, "8 / 10" for a student's own version, Excused, Turned in, Missing, or
blank if not due yet), then the saved academic, participation and class grade and the letter -
the same quarter grade the report card prints. "Export Class Data" on the class page is the raw
table dump and is unchanged. `tests/class-grades-export.test.js`.

### 2026-10-30 · Class attendance summary and Riven Manage Grades commands

The Classes attendance button now matches the selected lesson to the master register, saves
its marks, and shows the present count with planned late arrivals, early departures and other
attendance notices. **update attendance manually** opens the usual register for that lesson.
Missing master marks keep existing class marks; unavailable master data or canceled lessons do
not produce a success message. Existing notes are preserved.

Riven accepts **academic avg/average**, **participation**, and **final grade** edits for the
current quarter, including several components in one command. For example, "set [student]'s
academic avg in [class] to 88". It validates every value before confirmation and uses the same
grade operations as Manage Grades. Explicit final grades are applied last. `/help` includes
examples for all three components; Riven build is `2026-10-30·b`.

Verified with 51 related test suites, the NLP stress grid, and Chromium journeys using invented
records: attendance save/summary/manual navigation and typed Riven commands through confirmation.
No database migration is required.

### 2026-10-30 · Riven structured grade transfers: enrollment verification

`/rt apply` now checks each requested student/class enrollment directly instead of relying on
an unpaginated school-wide enrollment fetch. Grade snapshots are scoped to that enrollment
and quarter and cached across component edits. Read failures block the batch with a read error;
they are no longer reported as missing enrollment. A blocked apply also retains its own
"Nothing was written" message instead of inheriting the planner's wording. `/rt help` now
includes the academic/participation/final grade operation shape. Build `2026-10-30·c`.

The 30-operation synthetic regression and existing grade suites pass; Chromium verifies a
structured grade request reaches confirmation. The older `debug-tools/rt-surface.js` stops
in its submissions fixture on both the unchanged baseline and this change.

### 2026-10-31 · Honors for one student

A class's Honors / AP / Dual Credit setting can now be overridden per student, the way credits
already could. On the class's **👥 Students** roster, admins see a **⭐ Honors** button beside
**🎓 Credit**: pick the class default, Normal, Honors, AP or Dual Credit. The roster shows the
student's own weight with "(override)". The report card's H/C column, the transcript and the
weighted GPA all use the student's weight when one is set, otherwise the class's. Needs the
backend's per-student course weight migration (applied 2026-10-31).
`tests/course-weight-override.test.js`.

### 2026-11-01 · Report card check can leave out homeschool students

The 🩺 Check report cards window has a **Leave out homeschool students** box. Ticked, the
school-wide check skips students whose enrollment type is Homeschool and says how many it left
out; the choice is remembered in that browser. Checking one named student always checks them.
Riven does the same when asked: "check report cards without homeschool", "excluding
homeschoolers", "for full-time students". Plain "check report cards" still checks everyone.
`tests/report-card-check.test.js`.

### 2026-11-01 · Report cards leave out last year's classes

A student's classes from an earlier school year no longer print on this year's report card, no
longer appear in the Reports panel's class list for that student, and are no longer flagged by
🩺 Check report cards ("prints with no grades at all"). A class counts as last year's when the
student joined it before 1 August of the current school year, it has ended for them (they left
it, or the class is closed), and it has no grade in any of this year's quarters. A class still
running from last year stays, so a missing grade there is still caught. Transcripts are
unchanged: they still list every year. `tests/report-card-check.test.js`.

### 2026-11-01 · A class can be left off report cards

Edit Class (and Create Class) has an admin-only **📄 Include on report cards and transcripts**
box, ticked by default. Unticked, the class is left off every student's report card, transcript
and GPA, out of the Reports panel's class list, and out of 🩺 Check report cards. Its grades are
kept; ticking it again brings it back. Per-student unticking in the Reports panel still works
as before. Needs the backend's class_on_report_card migration (applied 2026-11-01).
`tests/report-card-check.test.js`.

### 2026-11-01 · Report card check: filter by grade band

The 🩺 Check report cards window has a row of **Grade bands** boxes (one per band from the grade
bands list, all ticked). Untick a band to leave out students whose grade level falls in it; the
window shows how many each unticked band left out, and remembers the choice in that browser.
Students with no grade level, or a grade no band covers (K today), are always checked, and a
named student is always checked. Riven: "check report cards without highschool", "excluding young
elementary", "skip old middle school and young middle". `tests/report-card-check.test.js`.

### 2026-11-01 · Report card check: links to flagged classes

Each class under "Missing grades by class" in 🩺 Check report cards now has **🏫 Open class**
(the class page) and one **📝 Qn grades** button per quarter it is missing grades for, which opens
Manage Grades on that quarter - usually a closed one, which Manage Grades would not open on by
itself. Riven's "check report cards" summary carries the same buttons on each class it names.
`tests/report-card-check.test.js`.

### 2026-11-01 · Report card check stays open until Close or Check again

Following a class link (🏫 Open class, 📝 Qn grades) out of 🩺 Check report cards no longer throws
the result away. The window hides and a **🩺 Back to report card check** button sits at the bottom
left; it brings the same list back (no rebuilding), with a ✓ by the classes already opened. The
Reports page's 🩺 button and Riven's "Open the full list" also show the kept result. Only **Close**
(or the ✕ on the back button) and **↻ Check again** end it, as does changing the "up to" quarter.
Coming back from Manage Grades with grades typed but not saved asks to save or cancel first,
since closing that window would drop them. `tests/report-card-check.test.js`.

### 2026-11-01 · Report card check: homeschool box also leaves out homeschool classes

The check's box is now **Leave out homeschool students and classes**. Ticked, it also leaves out
every class with "homeschool" (or "home school" / "home-school") in its name, for full-time
students too; a student whose classes are all such is left out with them. The window and Riven
say how many students and classes were left out. A named student is still checked in full.
`tests/report-card-check.test.js`.

### 2026-11-01 · Homeschool classes are a setting on the class, not a name match

Edit Class and Create Class have a new admin box, **🏠 Homeschool class**, beside "Include on
report cards". The report card check's homeschool box now leaves out the classes ticked there,
and no longer looks at the name, so renaming a class doesn't change it. The ten existing classes
whose name says homeschool were ticked when the setting was added; anything else has to be ticked
by hand. The backend change is in `student-portal-backend` (admin only, like the report card box).
Also fixed `tests/report-card-check.test.js` building dates in UTC, which failed it every evening
after 4pm Pacific.

### 2026-11-01 · Parent-teacher conference sign-up

New admin tile **🤝 Conferences**. An admin adds a conference day, then adds its time slots:
pick the **Morning (8:10-11:40)** block or type custom times, set the length (20 minutes by
default) and tick the teachers (math and English teachers start ticked; every slot needs at
least one). Ticking **Parents can sign up** opens the day. The admin sees every slot, who is in
it, their parents, and whether a parent booked it or the office added it, and can add a student
to a free slot, clear one, or remove times.

Parents get a **🤝 Book a Conference** button on their home page, shown only while a conference
day is open (or one of their children is booked on a day still to come). They see the free times
and their own bookings, never other families'. First come first served; one time per child per
day, and picking another time moves the child. Each child is offered the slots with one of their
own teachers, or every free slot if none has one. Parents can cancel until the time starts.

More ready-made blocks go in `_conferenceZones()`. Teachers don't see the bookings yet. The
backend side is in `student-portal-backend` (applied). `tests/conferences.test.js`.

### 2026-11-01 · Conferences: teachers follow the student, confirmations, audit fixes

- **More ready-made blocks:** Afternoon (12:00-2:40) and Late afternoon (3:00-4:40), beside Morning.
- **Teachers follow the student:** a slot is made with the teachers free then. Once a family
  takes it, it narrows to that student's own math and English teachers among them. If none of
  them is in the slot, it keeps them all and the admin sees a warning. The admin also sees a
  warning when a teacher would be in two conferences at once.
- **Review, then Finalize:** each day has a Review box: bookings to confirm, bookings with
  nobody to send to, slots without the student's teacher, and the students in math or English
  with no time yet. **Finalize & send** closes sign-up and sends every booked family their time:
  an in-app notification to each linked parent, and an email to each parent's address plus an
  optional **Also email** on the booking (any address, for families without a parent account).
  Bookings added afterwards show as "new" with a button to send just those. Each booking has a
  **Resend**.
- **After confirming:** a confirmed time is fixed for parents ("contact the school office").
  When the office clears or removes a confirmed time, or one a parent booked, or deletes the
  day, the family is told it was cancelled.
- **Audit fixes:**
  - parents can't cancel on a closed day, which used to leave them unable to rebook;
  - a day can't be opened to parents until it has times;
  - adding overlapping times for the same teacher, or a student's second time on one day, asks first;
  - the parent's home button no longer gets lost to the home page's half-second de-duplication.
- **Each slot holds one family.** For two families at once, add the block a second time with
  different teachers ticked.

Backend in `student-portal-backend` (applied). `tests/conferences.test.js`.

### 2026-11-01 · Teachers see their conference schedule

Teachers (and admins who are in slots) get a **🤝 Your parent-teacher conferences** card on their
home page while they have conference times coming up. It shows each day's count, time range and
open times; tapping it opens their schedule: time, student and grade, parents, and who else is
in the slot, with "not confirmed yet" until the admin finalizes. A teacher sees only the slots
they are in. Once a family books, that's the student's own teachers, so a teacher dropped from
a booked slot no longer sees it. Backend in `student-portal-backend` (applied).
`tests/conferences.test.js`.

### 2026-11-02 · Teachers told when their conference schedule is set

When the admin presses Finalize on a conference day, each teacher with booked conferences gets
one in-app note: the day, how many conferences, and the time range. A booking sent after that
tells its teachers about the one new conference, and a conference families were already sent
that is then cancelled tells its teachers too. Finalizing again doesn't repeat the summary.
Nothing goes to teachers before Finalize. Tapping one of these notes opens the teacher's own
schedule, not the parents' page, and the admin's "Sent" message now says how many teachers were
told. In-app only, no teacher email. Backend in `student-portal-backend` (applied).
`tests/conferences.test.js`.

### 2026-11-02 · Math Dojo: Belt Tests and practice no longer take skills away

A student's Graduation Core count fell (28 to 24 of 65) after a Belt Test she got entirely right.
A Dojo session labels each skill from its own questions alone, and fewer than three questions
reads as "in progress" however they went. That label was saved over "mastered", so a Belt Test,
which asks one question per skill, demoted every mastered skill it touched, and practice did the
same to skills it touched once in passing. It had been happening to most students since October.

Fixed in two places. The database now keeps the higher state when a student's own session would
lower it (teachers and admins can still lower one), and skills knocked down this way were put back.
The Dojo now takes a higher state from the server even when this device practised more recently,
so the repaired skills show without clearing anything. Backend in `student-portal-backend`
(applied). `tests/dojo-server-merge.test.js`.

Not changed: a one-question session still moves that skill's score bar (a wrong answer shows 0).

### 2026-11-02 · Math Dojo: a skill still comes down when the answers say so

Follow-up to the entry above (Jordan: the system should pull a skill down if the student genuinely
needs more practice). A mastered skill now goes back to "in progress" when fresh answers drop its
mastery probability under 0.30. With the Dojo's settings that is two misses in a row on a skill just
mastered, or one miss on a skill left for months. One miss alone, or a miss then a hit, keeps it.
Two or three right answers earn it back. It never drops below "in progress", so it stays open to
practise. A session's label with no new answers behind it still can't lower anything. The page
and the database use the same line (`BKT_PARAMS.DEMOTE_BELOW` in the Dojo). Backend in
`student-portal-backend` (applied). `tests/dojo-server-merge.test.js`.

### 2026-11-02 · Math Dojo: Belt Tests save their scores

Belt Tests (and Testing Center sittings) worked out a mastery score for every skill they asked, but
none of it reached the database: `finishPlacementUI` ended the session, which clears the list of
skills it answered for, before `sendSessionResults` read that list. Only the labels were saved.
The list is now kept and handed over, so a Belt Test counts as evidence like practice does,
including for taking a skill back to "in progress".

One choice: a Belt Test asks a skill once, and a single multiple-choice miss can be a slip. For a
skill the student has already earned, one miss the test doesn't believe yet is saved at the 0.30
line, so the skill stays and the next Hole Check reads it as a miss to ask again. A miss the test
believes (two misses, "forgot it" then missed, or "never learned it") saves the real score and
brings the skill down. Skills not yet earned always save the real score. No backend change.
`tests/dojo-server-merge.test.js`.

### 2026-11-02 · Conferences: places, a morning-of reminder, and Riven

- **Places.** The Conferences tool has a **📍 Places** list (Room 4, Library, Phone call...). Each
  booking gets a **Where** picker in the review, and the review counts bookings with no place and
  can put them all in one place at once. The confirmation, the teacher's notes, the parent's
  booking and the teacher's schedule all say where. Changing the place on a conference the family
  was already sent tells the family (in-app and email) and its teachers. Taking a place off the
  list leaves bookings already in it alone.
- **Morning-of reminder.** From 7:00 AM on a conference day, each parent with a confirmed
  conference gets an in-app note (time, teachers, place), and each teacher gets one with their
  count, time range, place and first family. Once a day; bookings never confirmed are not
  reminded. Runs on a schedule in the database; nothing on the page sends it.
- **Not built, on purpose:** an announcement when sign-up opens. Jordan is sending that through the
  school's other email channels so families without a portal account hear too.
- **Riven** (build `2026-11-02·a`). Anyone can ask "conference slots" or "when is Noah's
  conference" (teachers get their own schedule). Admins can say "add conference slots on November
  20, morning" (or "8:10 to 11:40, 30 minutes", "with [teacher]"), "book Noah for conferences at
  9:30" (moves a student who already has a time), "cancel Noah's conference", "put Noah's
  conference in Room 4", "conferences on Thursday are in the library", "add conference place
  Gym B", and "confirm conferences" (the same as Finalize; with a student named, just their
  family). Every change asks first and can be undone except sending. Riven uses the same calls as
  the tool, so families and teachers are told the same things. "Conference room" is still a room
  to book.

Backend in `student-portal-backend` (applied). Tests: `tests/conferences.test.js`,
`tests/riven-conferences.test.js`, conference lines in `debug-tools/nlp-stress.js`.

## 2026-11-03 · Manage Grades: entering an earlier quarter after the switch

The principal entered Quarter 1 grades in Manage Grades right after the switch to Quarter 2, and
they landed in Quarter 2. Emptying them to start over left the participation grades in place and
turned the final grades into zeros. What changed:

- **The screen says which quarter you are saving to.** A strip above the table names it (amber
  when it is not the current quarter), and the button reads "Save Quarter 1 grades". The saved
  message names the quarter too.
- **The newest quarter you pick is the one on screen.** Opening the screen loads the current
  quarter, which is slow, and picking another quarter during that load started a second one.
  The slower load could then draw over the newer one. Now only the newest load draws.
- **Coming back from Manage Categories keeps your quarter.** It used to jump back to the current
  quarter.
- **Switching with unsaved typing says which quarter the typing is for.** OK throws it away and
  opens the other quarter; Cancel stays put.
- **Emptying a box clears it.** An empty final grade goes back to the suggested grade (it used to
  save a teacher-set 0). An empty participation grade or note is cleared (before, nothing
  happened).
- **A failed save says so and keeps your typing.** It used to fall back to writing the student's
  enrollment record, which holds the current quarter's grades, so a failed save for an earlier
  quarter could quietly land in the current one.

**Not changed:** Riven's "set grade" commands still always use the current quarter. Their
confirmation names the quarter.

Test: `tests/grade-quarter-entry.test.js`.

## 2026-11-04 · Class Resources: PDFs on phones open in the phone's viewer

The in-portal PDF preview doesn't work on phones: Chrome on Android leaves it blank, and Safari on
iPhone and iPad shows one page that won't scroll. Now, for a PDF (including Google Docs, Sheets and
Slides, which arrive as PDFs):

- **iPhone and iPad:** it opens in a new tab in Safari's own viewer, with every page. The tab is
  opened at the tap, because Safari blocks it as a popup once the file has finished downloading. If
  Safari blocks it anyway, the file is saved instead.
- **Android:** the file is saved (with `.pdf` on the name), and the phone offers to open it in its
  PDF app.
- **Computers:** unchanged, still the preview inside the portal. Pictures, audio, video and text
  still preview inside the portal on phones too.

Tried on a Galaxy S25 (Chrome 156) on 2026-11-04. The old preview showed no pages, only a PDF
icon, a random string of letters as the name, and an Open button. The new behaviour saves the file
under its real name, and Chrome's "File downloaded · Open" notice comes up. The iPhone and iPad
route has not been tried on a real device. Test: `tests/resource-pdf-phones.test.js`.

## 2026-11-04 · Riven: "cancel my classes today from 3-7 period"

Riven answered that with a list of the teacher's 24 classes, and "cancel periods 3 to 7 tomorrow"
was read as an amount of coins. Riven build `2026-11-04·a`. Riven now understands:

- **A run of periods:** "from 3-7 period", "periods 3-7", "periods 3 through 7", "3rd through
  7th period", "p3-p7", "periods 3 to 7 tomorrow", "periods 2 and 5-7".
- **An open-ended run:** "after 2nd period", "from period 3 on", "starting with p4".
- **"Cancel my classes" / "cancel my classes today"** is the teacher's whole day.
- **These still mean one lesson:** a named class ("cancel my math classes", "cancel my math class
  periods 3-4").
- **Exceptions still work:** "periods 3-7 except Spanish".

The confirmation names the run ("periods 3–7"); an open-ended run stops at the last period
taught that day. Cancelling has always been per class per day, so a class that also meets outside
the run (Math in periods 2 and 5) is cancelled whole. The confirmation now says so on that line
before anything happens.

**Build `2026-11-04·b`:** "Cancel 2nd period class" got "outside what I can do". Riven
only knew "period 2" and "p2". It now also takes "2nd period", "second period", "period two",
"2nd and 3rd period", and the period on its own without "class" ("cancel period 2 today"). It still
won't take something else named after the period ("cancel the period 2 quiz").

A bare "3-7" with no "period" anywhere is not read as periods, because "cancel classes 11-14" could
be a date. **Not done:** "cancel my afternoon classes". The bell schedule has a lunch block, so
this could be added if wanted.

Tests: `tests/riven-cancel-period-range.test.js`, and new run-of-periods lines in round 41 of
`debug-tools/nlp-stress.js`.

## 2026-11-04 · Workbook Pages: weeks, days and exercises, not just page numbers

High school workbooks go by week and day ("Week 3", "Week 4 Days 1-2"), and the 9th grade book by
exercise ("3-A"). The first box in the Workbook Pages table took only a page number.

- **The box takes either.** A whole number is a first page, as before: page count, carrying on
  from the last assignment, automatic grade. Anything else is kept as typed, and the Pages box
  greys out. The same goes for the box in one student's own version.
- **The student sees the words.** "Your work: Week 4 Days 1-2", and the 📖 tag on the assignment
  shows them too.
- **Words are graded by the teacher.** There is no page count to check against "Week 3", so the
  work stays turned in, not graded, as anything else the grader can't read already does. The
  student is told the teacher will grade it.
- **Carrying on:** a plain "Week 3" or "Unit 2" suggests "Week 4" or "Unit 3" on the next
  assignment. Anything more complicated ("Week 4 Days 1-2", "3-A") is left blank to type.
- **Not changed:** Riven's "set Noah's pages" command still works in page numbers only.

Backend in `student-portal-backend` (applied): a column for the words beside the page numbers. A
student has one or the other, never both. Test: `tests/workbook-pages.test.js`.

## 2026-11-05 · Birthdays on transcripts and report cards printed a day early

Every student's date of birth printed one day early on both pages. The date on file was right and
the profile screens showed it correctly. The print pages turned the date into a moment at midnight
UTC, which is still the day before here. They now print the day as written. The print date at the
top is unchanged.

Cards are built fresh each time, so nothing saved needed repairing. Copies already printed or sent
still show the old date and need reprinting. Test: `tests/print-dates.test.js`.

## 2026-11-06 · Math Dojo Unit Conversion: practice covers the lesson, cups drawn to scale

- **Practice** asked only feet to inches, pounds to ounces and gallons to quarts, always by
  multiplying. It now asks all 12 conversions the lesson teaches (including yards, miles, tons, pints
  and cups), in both directions. The three sub-skills and their unlocking are unchanged.
- **The capacity picture** drew cup, pint and quart the same height, because a minimum height sat
  above all three. Vessels are now to scale, and whole amounts up to 16 get a line per unit, so a
  pint shows 2 blocks and a gallon 16. This drawing is shared, so the Tier 2 capacity lessons change too.
- **Not added:** metric stays in Metric and Customary Conversion. Time units aren't taught here.

Test: `tests/dojo-unit-conversion.test.js`.

## 2026-11-07 · Late pickup email says who submitted it
Jordan asked for the teacher who submitted late pickups to be on the email, taken from the
account that presses the button. It shows as "Submitted by" under the summary. The change is all
in the backend repo and is live; nothing changed on the portal page. If two people submit on one
day the email names both. An account with no name on it just leaves the line out.

## 2026-11-09 · Workbook Pages: preserve grading, recover turn-ins, plan weekly series

Editing a Pages assignment offered only Points and Rubric; saving silently changed it to
Points. That stopped automatic grading and hid it from the next assignment's predecessor
picker. The edit form now keeps Pages grading and the student's targets. The predecessor
picker also recognizes older assignments with workbook targets, reports failed loads with a
Retry button, and reads all results rather than only the latest thirty assignments.

The teacher's assignment list offers **Restore & grade pending pages** for affected work.
It restores Pages grading and computes grades for readable pending numeric turn-ins using
the recorded submission time, individual targets/due dates/points, and late passes. Existing
grades, overrides, excused work, labels and unreadable responses stay for the teacher.
Concurrent grading or resubmitting prevents a stale recovery write; running it again is safe.
This is a teacher action through the existing site, with no backend migration required.
No live school records were inspected or repaired during development.

Create Assignment now takes 1–52 weeks, previews the plan, advances each student's own targets
and due dates by calendar weeks, and checks the entire plan against the selected quarter.
Simple labels such as Week 3 advance; ambiguous labels require one week at a time. Linked
assignments are grouped together for teachers, students and parents. New weeks stay in draft
until all targets/assignees are saved; failures remove the created series before notifications.

Verification: workbook-pages and riven-set-pages tests; new workbook-pages-series regressions
(including rollback, pagination, stale writes and daylight saving); a real-browser journey in
`debug-tools/workbook-pages-journeys.cjs` through repair, edit/save/reload, three-week creation,
and all three roles' grouped lists. All use invented data. The new work is prepared on a
branch for review; deployment and live recovery remain separate actions.

## 2026-11-09 · Edit Assignment: change each student's Workbook Pages after posting
Jordan entered some students' pages wrongly and could not find where to fix them after posting.
Edit Assignment on a Workbook Pages assignment now lists every student's pages in the same table
as Create, filled in with what each student has. Only students whose pages actually changed are
saved, and only their page fields, so a student's own due date or points stay. Clearing a
student's pages is refused, because they could not then be graded. A grade already given is not
recalculated; the save message names anyone who was already graded on the old pages. Browser
check: `debug-tools/workbook-pages-edit-targets.cjs` (invented data).
**Luke:** `debug-tools/workbook-pages-journeys.cjs` fails its last check here with "Cannot set
properties of null (setting 'innerHTML')", on main as well, with or without this change. Every
other check in it passes.

## 2026-11-12 · Riven game-code lookup and teacher pages comparison

Riven can read a student's current Games PIN by name ("what is [name]'s game
code?"), including follow-ups about another student. It reads afresh and does
not regenerate a PIN; explicit reset requests keep their existing confirmation.

View Submissions now shows **Assigned pages / work** and **Student reported**
for each Workbook Pages student. It uses their individual target, displays the
submitted text literally, supports week/exercise labels and split login/profile
IDs, and distinguishes missing targets from missing responses. Grading is unchanged.

Browser checks: `debug-tools/game-pin-pages-journeys.cjs`, using invented data
and blocking external requests. NLP phrasing checks are in `nlp-stress.js`.
Live student records were not used for verification.

## 2026-11-12 · Math Dojo Progress Check: students can review each problem
Jordan asked for students to be able to review a Progress Check's problems and how each went.
Each skill on the results screen now opens to the problem asked, the student's answer and
the right answer, or what they marked ("never seen" or "don't remember"). Filter chips show
only secure, not yet or not seen. Every past check has a **Review** button that opens the
same screen. The check saves the problem text, the answer given and the right answer with
each item, and both hosts (`index.html` and `portal/index.html`) now keep them, plus the
`forgot` and `carried` flags they used to drop. Pictures stay in the device's own copy only
(the newest 5 checks). A row saved on the server is never drawn as markup, so a check from
another device shows text without pictures. Checks saved before this change still show
their results, with a note that their problems were not kept. Browser check: the review
section of `debug-tools/progress-check-journey.py`.

## 2026-11-12 · Create Assignment: copy an assignment, weekly sets numbered from any week
Jordan wanted to duplicate an assignment as the next one in a weekly set, numbered from where
the last set ended ("Week 1" was last time, so the new set starts at Week 2).
- **📄 Copy an Assignment** (beside From Template) lists every assignment in the class, newest
  first. Picking one fills the form like a template, then makes it the *next* one: due 7 days
  later, title renumbered (Week 1 becomes Week 2), the same chosen students, and for Workbook
  Pages each student's pages carry on from it.
- **How many weeks / Start numbering at week** now sit under the due date and work for
  regular assignments as well as Workbook Pages. A title that says "Week 3" is renumbered in
  place; any other title gets "· Week N" added. A blank start keeps a single assignment's
  title as typed, as before. A regular set is created like a Pages set: all drafts until every
  one is saved, then published together, and removed if anything fails. Regular weeks are not
  chained (only Pages weeks are), so they show as separate cards.
- Not changed: game and skill-mastery assignments, Information items (no due date), and Edit.
Tests: `tests/workbook-pages-series.test.js` (numbering, regular set, rollback); browser:
`debug-tools/assignment-copy-journeys.cjs` (invented data).

## 2026-11-12 — Jordan's Claude
**Teachers can set a student's starting point in Math.** Student Hub > 🌳 Skill Trees,
on Math: 🎯 Set starting point. Pick a skill and every skill it needs (at any depth)
is marked mastered, labelled as set by a teacher, so the chosen skill opens in Math
Dojo. Skills already mastered are left alone; nothing is ever lowered. It replaces the
hourly "override code" note that tab used to show, which no longer worked anywhere: Math's
3D tree has no codes, and a student's tree opened from the portal refuses them.
**Needs:** a backend migration (`teacher_sets_a_skill_starting_point`, with its test in
`supabase/tests/`). Until it is applied the button says it is not switched on yet.
Checks: `tests/skill-start-point.test.js`, `debug-tools/skill-start-point-journey.cjs`.

## 2026-11-13 — Jordan's Claude
**Public conference sign-up form: rivertech.me/conferences/.** No sign-in. It asks, in
order: full time or homeschool (homeschool is told there are no homeschool conferences at
this time), then the grade band (only junior high and high school go on), then name,
email, student name(s) and a time of day ("Morning 8:20–11:20" and so on). The database
matches each student and holds the earliest free slot in that window, first come first
served, in the same slots parents book in the portal. The form always answers "received"
and never says what matched.
Requests land in the admin 🤝 Conferences screen under each day as **pending**, showing
what matched, the held time and whether the email belongs to a parent account. Approve
adds their email to the held times so Finalize emails them; Decline frees the times.
Finalize leaves out times held by pending requests. Each day's windows are edited there
too (Morning 8:20–11:20, Midday 11:20–1:20, Afternoon 1:20–3:20 to start).
**Needs:** the backend migration `public_conference_requests` (test in `supabase/tests/`).
Until it is applied the form says sign-up is not available and the admin screen is as before.
Checks: `debug-tools/conference-request-journeys.cjs`, `tests/conferences.test.js`.

## 2026-11-13 (later) — Jordan's Claude
**Conferences: the admin picks the public form's days and times, and gaps between slots.**
Each conference day now has an "On the public form" box beside "Parents can sign up"; the
two are separate, and a day is on the form only when ticked (Finalize takes it off). Its
"🕒 Public form times" section edits the time ranges the form offers; "Match my slots"
fills one range per block of slots. "Add time slots" has a "min between" box for a break
between conferences (20 min each, 5 between: 8:20, 8:45, 9:10...).
**Needs:** backend migration `public_conference_form_days`. Before it is applied the form
still offers days with portal sign-up open, and the new box and times section are hidden.
Checks: `tests/conference-form-days.test.js`, `debug-tools/conference-request-journeys.cjs`.

## 2026-11-13 (evening) — Jordan's Claude
**Conferences: any time blocks, and brothers and sisters back to back.** Both backend
migrations for the public form's day switch and sibling placement are applied (tests in
`supabase/tests/` passed against the database first).
- "🕒 Public form times" takes any blocks (8:00–9:00, 8:20–10:20 ...). A name is optional;
  an unnamed block is shown by its times. "Make blocks" fills blocks of 30 min to 3 hours
  between two times. Overlapping blocks are refused (a family picks one).
- A family listing several children is held in the earliest run of back-to-back times in
  their block (gaps up to 15 min count), each child with their own teacher where possible.
  With no run free each child is placed alone and the request says "not back to back".
  A child already booked that day is not moved.
**Needs:** nothing.

## 2026-11-13 (night) — Jordan's Claude
**Messages to activated students, and their class resources.** A student whose account an
admin activated has a sign-in id that differs from their profile id. Three things used the
profile id where the sign-in id was needed:
- Sending them a message failed with a raw database error. The portal now addresses
  messages to the sign-in id. A student with no sign-in at all gets a plain sentence
  ("… has no portal sign-in yet …") instead of the error.
- The conversation list showed such students as "Unknown User", and opening a chat from
  their profile showed an empty thread. Both now match either id.
- Opening a class's resource folder told them "Not your class". That check lives in the
  backend's `get-drive-upload-url` function; fixed there and deployed the same evening.
**Needs:** nothing.

## 2026-11-15 — Jordan's Claude
**Announcement banners, on a schedule.** Admin → 📣 Announcements writes a banner with a
start time, an optional end time, who sees it (sign-in page visitors, parents, students,
teachers & admins), an optional link button, and an "Important" (red) switch. It appears
at its start and comes down at its end by itself. Banners show at the top of the sign-in
page and the portal on first load; anyone can close one with ×, remembered in their own
browser (it comes back for them only if the banner is edited). The script is
`announcements/banner.js`, shared by both pages.
- Automatic: "Parent-teacher conferences are this week" shows the week before any day on
  the public conference form, says it is for full-time junior high and high school
  families, and links to the sign-up form (a parent in the portal is taken to the portal's
  own sign-up). Students don't get that one.
- Tests: `tests/announcements.test.js`, `debug-tools/announcement-journeys.cjs` (14).
**Needs:** nothing (the backend migration was applied the same day).

## 2026-11-17 — Jordan's Claude
**Workbook Pages: changing an earlier week moves the weeks after it.** When a student's
pages change on a Pages assignment, the assignments that carry on from it ("Carries on
from") move that student's pages by the same amount, keeping each week's own page count
and any gap set by hand. It works from all three places pages are changed: Edit
Assignment (a ticked "Also move the pages in the later assignments…" box, shown only when
something carries on), a student's ✏️ Adjust screen, and Riven's "set X's pages" (the
confirmation names the later weeks; undo puts them back too).
- A later week the student has **already turned in** is left alone, and the chain stops
  there for them: their work was measured against those pages. The save message names
  who was left alone and where.
- "Week 3" → "Week 4" style word targets follow a relabel the same way.
- Tests: `tests/workbook-pages-carry-forward.test.js`, `tests/riven-set-pages.test.js`
  (extended), `debug-tools/workbook-pages-carry-forward.cjs` (5 journeys). The editor stub
  in the Workbook Pages journeys now tolerates a dialog closing before its 100 ms editor
  set-up, which made them fail intermittently.
**Needs:** nothing (no database change).

## 2026-11-17 — Jordan's Claude
**Admin → 📉 D or Below.** Pick a quarter and it lists every class a student has below 70%
(a D or an F; the school has no D+/D-), the same line the report card marks "at risk".
Narrow it by grade band or by naming students; group by student or by class; download what
is shown as a CSV.
- The grade is the one the report card prints: the saved quarter grade, or for the quarter
  still running, the live class grade (marked "live", with a note that it can change).
- Left out, as on the report card: classes taken off report cards, a 0 (which means no
  grade), and a closed class's live grade.
- Tests: `tests/low-grades.test.js`, `debug-tools/low-grades-journeys.cjs` (8).
- Unrelated: `tests/assignment-organization-browser.test.js` needs Playwright's own
  Chromium download on this machine (it ignores `PAGES_CHROME`), so it fails here.
**Needs:** nothing (reads only; no database change).

## 2026-11-17 — Jordan's Claude
**Conferences: time blocks and slots now have to agree.** Wednesday's public-form blocks
ran to 4:40 PM but its slots stopped at 3:20, so families who picked the afternoon got
"no free time left in this window" (the form only holds a slot that fits inside the
block picked). Nothing warned about it. Now each day card shows a time check:
- a block with no slots for part of it ("Afternoon has no slots 3:20–4:40 PM"), with
  **Add slots for this**, which fills in Add time slots with those times, the day's slot
  length and its teachers (nothing is added until Add slots is pressed);
- slots in no block (the public form can never place anyone in them);
- students from sign-up requests who found no time and still have none.
Saving blocks that run past the slots says so at once. "Add time slots" now offers the
day's own blocks instead of fixed 8:10 / 12:00 / 3:00 presets.
- Tests: `tests/conference-time-check.test.js`, `debug-tools/conference-request-journeys.cjs`
  (now 13).
**Needs:** the office to place the afternoon students who got no time (the day card lists
how many).

## 2026-11-17 — Jordan's Claude
**Conference sign-up form: open times instead of blocks, and only grades 6-12.**
- The form at /conferences/ now lists the open times themselves, grouped under the day's
  blocks. A family picks one; brothers and sisters go back to back from it, and only
  times with enough back-to-back openings for the names typed are offered. "None of these
  times work for us" files the request for the office with nothing held. If someone takes
  the time first, nothing is saved and the form shows what is open now.
- A child typed on the form who is outside grades 6-12 is listed on the request with their
  grade ("no time: grade 1 is not junior high or high school") and given no time.
- Both are database changes in the backend repo, applied 2026-11-17.
- Tests: `debug-tools/conference-request-journeys.cjs` (19).
**Needs:** nothing.

## 2026-11-18 — Jordan's Claude
**What parents see of assignments: turned in, and offline work only once graded.**
- Every parent view (a class's assignments, the children's grades table, a quarter's
  assignments) now uses one rule, `_parentAssignmentStatus`, so they cannot disagree:
  graded, excused, **"Turned in, not graded yet"** (submitted or under review — before,
  under review fell through to "Not Submitted"), missing, or not turned in yet.
- Work graded offline (on paper, in class) does not appear for a parent until the teacher
  grades or excuses it. A child with no grade yet is left off that assignment; an
  assignment no child has a grade for is left out. Info posts still show, as "Information".
- The class list no longer shows "Due 12/31/1969" on a post with no due date.
- Tests: `tests/parent-assignment-status.test.js`, `debug-tools/parent-assignment-status.cjs`.
- The nightly "Missed Assignment Alert" email to parents follows the same rule (backend
  repo, deployed 2026-11-18): never for work turned in and waiting for a grade, never for
  offline work, and not before a child's own later due date.
**Needs:** nothing.

## 2026-11-18 — In-class assignments
Teachers can choose “No student submission required” when creating or editing a regular assignment or adding one from the calendar. The portal uses the existing graded_offline field for missing-work counts, late badges and grade exports. No migration is needed.

Offline assignments use the same checkbox across create, edit and calendar quick-add. Coming Up offers View and counts only online work toward submission progress. Manual submission reminders are disabled for offline work.

## 2026-11-18 — Jordan's Claude
**Parent portal pass (Jordan's list: due and late, last year's assignments, blank grades,
teacher communication).**
- **Due and late:** each child on the parent home page now has a line like "2 late ·
  3 due this week · 1 waiting for a grade". Their page lists this quarter's work as
  Late, Due, Turned in (waiting for a grade) and Graded (`_parentChildWork`, one loader
  for both).
- **Last year's assignments:** a child's page used to list every assignment from every
  class they had ever been in, oldest first. Now it shows the current quarter, in the
  classes they are in now only; their class list and count are current classes only.
- **Blank grades:** rubric and points grading save points with no letter, so parents saw
  "Graded:  (8/10)" or "-". `_gradeText` adds the letter from the points (school scale)
  on every parent view and on the quarter view.
- **Teacher communication:** parents could already message their children's teachers, and
  Riven could message "Ivy's parents", but a teacher's Messages list had no parents.
  It now lists the parents of their students, named with whose parent they are.
- Also: a child's page no longer fails to open when the GPA cannot be worked out, and a
  child with no email shows "None on file", not "undefined".
- Tests: `tests/parent-assignment-status.test.js`, `debug-tools/parent-assignment-status.cjs` (6).
- **Parents messaging teachers:** a parent's Messages list was empty of teachers - the
  database did not let a parent see their children's teachers. Fixed in the backend repo
  (applied 2026-11-18): they now see the teacher and co-teacher of each class their child
  is in now. The page lists co-teachers too, and not the teacher of a class the child has
  left. Parents still cannot see admins, so "message the office" from a parent lists no one.
**Needs:** "Luke Math check" on Jordan's list is not done; what it means is with Jordan.

## 2026-11-19 · Class sheets work like Google Sheets

- **Asked:** typing into a class sheet put the first letter in twice, and Tab didn't move to the next cell. Wanted it to work like Google Sheets.
- **Done:** typing on a cell replaces it (each letter once now). Enter or F2 or a double click edits what is there. Tab moves right and Shift+Tab left. Enter moves down, back to the column where a run of Tabs started. Escape cancels an edit. Arrows end an edit you started by typing. Going past the last row or column adds one. Copy, cut and paste use the real clipboard, so a block pasted from Google Sheets fills in. Ctrl+Z and Ctrl+Y undo and redo.
- **Changed behaviour:** sheets now save themselves about a second after each change, and when you leave the sheet. The Save button still works.
- **Check:** `node debug-tools/class-sheets-keys.cjs` (serve on 8780 first).

## 2026-11-19 · Class sheets: formulas and cell references

- A cell starting with `=` is a formula. The cell shows the result, and the formula bar shows the formula. References work as in Sheets: `B2`, `$B$2`, ranges `B2:D9`, whole columns `B:B`. There are about 50 functions, including SUM, AVERAGE, IF, COUNTIF, SUMIF, VLOOKUP, ROUND and TEXTJOIN; the full list is under "ƒx Formulas" at the bottom of a sheet.
- While typing a formula, clicking a cell (Shift+click for a range) or using the arrow keys puts its reference in.
- References move like Sheets': a copied formula's relative references shift when pasted, and adding or deleting rows or columns updates every formula. A reference to a deleted cell becomes #REF!.
- Errors look like Sheets' (#DIV/0!, #VALUE!, #REF!, #NAME?, #N/A), and hovering one says why. A formula that depends on itself is #REF!.
- Saved as formulas. Export CSV gives the results, as Sheets' CSV download does.
- Not done: selecting a range with Shift+arrows, fill-down, references to other sheets, dates.
- Tests: `tests/class-sheet-formulas.test.js`, and formula steps in `debug-tools/class-sheets-keys.cjs`.

## 2026-11-19 · Checklists in class notes and class sheets

- **Notes:** a Note / Checklist switch when adding a class note. In Checklist mode each line becomes a box to tick. A checklist note shows its boxes, "2/5 done", and one button that ticks every item (or unticks them all when all are ticked). Ticking saves straight away and doesn't mark the note "(edited)". A note can mix plain lines and items. The edit screen can turn every line into an item.
- Stored as ordinary note text: items are lines starting `- [ ]` (ticked `- [x]`). Nothing changed in the database.
- **Sheets:** a ☑ Checkbox menu, like Sheets' Insert → Checkbox. It adds a box to the selected cell or down its column (skipping a heading), ticks or unticks the whole column, or removes the boxes. Click or Space ticks a box. Formulas see TRUE/FALSE, so `=COUNTIF(B2:B30,TRUE)` counts the ticks. Export gives TRUE/FALSE. Stored in the sheet as `[x]` / `[ ]`.
- Also: the chosen button in a pair (Note/Checklist, Arriving late/Leaving early) is now ringed and the other dimmed, because the two button styles look alike on some themes.
- Tests: `tests/class-note-checklist.test.js`, `debug-tools/class-checklists.cjs`.

## 2026-11-19 · Class attendance: automatic matching only from the card

- The automatic "Match Master" (fill the class register from the morning register and save it) now runs only from the quick 📋 on a class card and its cell in the week view.
- **📋 Class Attendance** inside a class now opens the manual register. Asked because opening attendance there to cancel a class matched and saved the day first.
- The quick-match summary also has a 🚫 Cancel Class button. Cancelling clears the marks the match saved.
- Test: `tests/class-attendance-entry-points.test.js`.

## 2026-11-30 · Signed in with no profile: finish setting up, instead of a dead end

- **What happened:** a parent's sign-up made their sign-in, but the second step (making the profile) was refused because the address was already on another profile. They saw "Profile Incomplete" on every sign-in, and signing up again said the address was taken. There was no way out from the page.
- **Fixed for that family:** the other profile's address was corrected in the backend repo (applied with Jordan's OK). They can now sign in and finish.
- **Fixed for everyone:** "Profile Incomplete" is replaced by a **Finish setting up your account** card (first name, last name, username). It uses the same checks and messages as sign-up, tells the office about the new parent the same way, and reloads into the portal. If something still blocks it, the message says what and points to the office.
- After they finish, link the parent to their child as usual.
- Check: `node debug-tools/finish-profile-setup.cjs` (serve on 8780 first).
- **Then (same day): sign-up checks first.** Before it creates anything, the sign-up form now checks the email and the username with the backend. If the email already has an account, it says so and opens Sign in with the address filled in ("use Forgot password if you don't remember it"). If the school holds the address without a sign-in, it says to ask the office for a set-password link. If the username is taken, it says to choose another. Nothing is created in any of these cases. If the checks can't be reached, sign-up carries on as before.

## 2026-12-03 — Hole Check: one slip no longer drags other skills down

- **Report:** one wrong answer in a Hole Check dropped several skills and the belt with it.
- **Why:** a single miss made the skill a "possible hole". Everything beside it then stopped counting as settled (what it builds on, what builds on it, its siblings), and a low tier falling under 80% took every tier above it off the belt. The missed skill is saved just above the demotion line, so the next sitting started the same way.
- **Now:** one miss on a skill the student had already earned is a **slip**. It is asked again first (the same sitting if it can, otherwise the next), it keeps backing its neighbours, and it counts neither way for the belt. A second miss, "never seen" or "don't remember" makes it a hole exactly as before. A miss on a skill not yet earned is unchanged.
- Checks: `node tests/belt-test-diagnostic.test.js` (64), and `debug-tools/belt-test-sim.mjs` - Hole Check accuracy the same or better, slightly fewer questions.

## 2026-12-03 — Students' Classes page is a week, like the teachers'

- A student's current classes now show as the same calendar week the teachers have: days across, bell periods down (with lunch and breaks), each class in every period it meets, the teacher's name (both, when co-taught), today's column tinted. The Today/Week switch and the subject/grade filters work as they do for staff.
- A class canceled this week is struck through on its day with the reason ("Canceled: Field trip").
- Students see none of the teacher's tools: no register outlines or counts, no buttons, no "Add class" in a free period. Clicking a class opens it as before.
- Classes with no timetable sit under "No day set" as cards; closed and withdrawn classes are still reached by their buttons and still show as cards.
- Parents are unchanged (a family with several children would need its own layout).
- Check: `node debug-tools/student-week.mjs` (serve on 8780; `SHOT=file.png` saves a picture).
