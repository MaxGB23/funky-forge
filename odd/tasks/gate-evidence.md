# gate-evidence — bind the review to the artifact, and make the three contracts agree

Three defects that validation run C found in the tool itself, plus one documentation debt. Each has an issue with
its reproduction; this feature is the fix.

## Specs

**S1.** A gate report is bound to the body hash of the artifact it reviews. `check <phase>` refuses with
`GATE_REPORT_STALE` when the report names a different body, in `draft` as well as in `approved`. Today only an
approved artifact is protected, by `APPROVED_CONTENT_CHANGED`, and a draft re-passes against a report written for
the body before the last correction. Issue #82.

**S2.** The binding is repairable without guessing: the refusal names the hash the report carries and the hash the
artifact has, and the artifact's hash is printed by a command the user already runs. A report with no binding key
is refused with a message that says what to add, never silently accepted.

**S3.** The design contract has one answer. `skill/templates/design.md`, `skill/references/02-design.md`,
`docs/artifacts.md` and `src/lib/required.js` name the same required sections. A test fails when a shipped template
for a phase omits a section that phase requires; drift becomes a red suite instead of a `MISSING_FIELD` in a run.
Issue #83.

**S4.** A table row whose cell count differs from its header's is refused, with the line number. A line that
continues a table row — text under a row, not starting with `|` — is refused as wrapped rather than dropped in
silence. `NFR_INCOMPLETE` then counts only well-formed rows. Issue #84.

**S5.** `docs/testing.md` asserts no live count of files, lines or tests. A count in prose is a claim nobody
regenerates; the page keeps its measured rules and drops the numbers. A test fails if a live count reappears.

**S6.** Every error code this feature adds appears in `docs/cli.md` with its message and exit code, in the same
table as the codes beside it.

## Tasks

| ID | Specs | What | Commit |
|---|---|---|---|
| T1 | S1, S2 | RED tests: a draft artifact whose report describes an older body fails; the message names both hashes; a report with no binding key fails with what to add | — |
| T2 | S1, S2, S6 | The binding: the key in `parseGateReport`, the comparison in `evaluate`, the codes in `docs/cli.md` and the gate-report template | — |
| T3 | S3 | RED test: every section `required.js` demands for a phase is a heading in that phase's template | done — `tests/required.test.js`, RED on the first run |
| T4 | S3 | Make the four agree — **two** sections, not one: the template shipped neither "Must-have coverage" nor "Open decisions" | done — `22fad2c` |
| T5 | S4 | RED test: a wrapped NFR row and a short row are refused with their row number | done — `tests/crosscheck.test.js`, RED before the rule existed |
| T6 | S4 | The table shape rule in `markdown.js`, applied by the NFR check | done — `c2a5548`, code `TABLE_ROW_SHAPE` |
| T7 | S5 | Remove the live counts from `docs/testing.md`, and the test that keeps them out | done — `792ec3f` |

## Log

**L1** (owner, verbatim): «soluciona todo, deja pulido todo, si sale un defecto, abre su issue. Los jueces en odd
son clave para encontrar cosas antes de implementar y afirmaciones. RDD no olvides cuando sea necesario, dale
empecemos»

**L2** — Plan written from the three issues and their reproductions. The one decision the plan takes rather than
asks: the binding key is required, because optional binding protects nobody and a report without it is exactly the
defect. The cost is that every gate report written before this change must gain one line, and `check` will say so
in a message that quotes the hash to paste. Whatever a blind judge decides about that trade is recorded here before
code is written.

**L3** — The template gap was **twice** the size the issue described. `required.js` demands eleven design
sections: nine by exact title, "Must-have coverage" by shape, and "Open decisions" by shape. The shipped
template carried nine and a gate checklist — it had neither of the two. So a project initialized from the
template could not pass its own gate without inventing two headings, and the reference documented nine fields.
The issue said one; the test said two; the code was the arbiter. Amended on #83.

**L4** — S4 was written with two codes (`TABLE_ROW_SHAPE`, `TABLE_ROW_WRAPPED`) and shipped with one. A wrapped
cell's reliable, deterministic signal **is** the short row: the continuation line never starts with `|`, so the
row loses cells. Detecting "a non-blank line after a row" as a second code would refuse the project's own
documents, where a paragraph often follows a table without a blank line. One code, no heuristic, and the message
names the wrap as the usual cause. Scoped to the NFR table — the one the gate counts and certifies; widening it to
every table would refuse projects that were fine before this release.

**L5** — Files touched, per unit, in three commits: `fix(check)` for #84 (`markdown.js`, `crosscheck.js`, its
test, `docs/cli.md`, `docs/artifacts.md`); `docs(skill)` for #83 (template, reference, its test); `docs(testing)`
for S5. Suite: 337 tests, all passing, `pack:check` clean.
