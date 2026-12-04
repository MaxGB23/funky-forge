# Validation run C — the method with the CLI in the loop

This page records one run of the four phases **through `funky-forge` itself**, with no hand edit to
`.funky-forge/` standing in for a command. Projects A and B were run by hand with `check: manual` everywhere,
because the CLI did not exist; they prove the protocol. This one proves the tool.

## What it establishes that A and B cannot

The method survives being run by its own tool: every gate was passed by a command, every approval was written by
`funky-forge approve`, every revocation by `funky-forge stale`, and the one change request that arrived after an
approval was propagated, re-gated and re-approved without anything being edited by hand.

It also establishes the limit. **None of the findings this page records was detected by `check`.** Every one
came from an independent reviewer reading the artifact. The tool certifies shape, arithmetic and the hash; it
does not read for truth.

## The scenario

A distributor with twelve vans in Mexico City, about 180 stops a day, six days a week. The internal client wants
daily route planning and proof of delivery, replacing a spreadsheet and a WhatsApp photo album. One developer,
five weeks. The declared reference rate is 500 MXN an hour — a reference for this run, not a rate any client
confirmed.

Its distinguishing premise: **the client adds a must-have after the design is approved** — the driver must be
able to reschedule a stop from the road. That is the change request the write side of the gate exists for.

Run in a scratch project outside the repository, created with `funky-forge init --language en
--proposal-language es`.

## Phase by phase

| Phase | Review runs | Terminal verdict | Gate | Approval |
|---|---|---|---|---|
| `problem` | 16 | `PASS_WITH_RISKS`, 4 findings, one rewrite | `check problem` exit 0 after `gates/1-problem.md` | `approve problem` wrote the four keys and re-verified the hash |
| `design` | 9 | `PASS_WITH_RISKS`, 8 findings, two `BLOCK`s before it | `check design` exit 0 | `approve design`, then revoked and re-approved twice |
| `estimate` | 5 | `PASS_WITH_RISKS`, 7 findings | `check estimate` exit 0 | `approve estimate`, re-approved after repricing |
| `proposal` | 4 | `PASS_WITH_RISKS`, 3 findings | `check proposal` exit 0 | `approve proposal` |

The change request was exercised twice: once as the client's new must-have, and once when the client-facing
review found a defect in the approved design (a morning with one driver absent stopped the whole day).

Abridged: the real output prints one `would write:` line per artifact, a `dry-run` line, and the
`N error(s)` count after the errors.

```text
$ funky-forge stale design --dry-run
  would write: design.md (draft) · estimate.md (stale)
  unchanged: proposal.md (not approved: draft)

$ funky-forge check estimate          # after propagation
  error: STALE_ARTIFACT: a dependency changed after approval
  error: DEPENDENCY_NOT_APPROVED: design.md is "draft"; approve it first
  exit 1
```

Propagation touched only approved dependents, never degraded what was already degraded, and refused to advance
until the dependency was approved again. That path worked on every attempt.

## Failures, recorded as findings

1. **`check` does not bind the gate report to the artifact hash.** A draft artifact whose gate report
   describes an older body still passes: `check problem` returned `ok` in 0.2 seconds against a
   `gates/1-problem.md` written for a previous body. An approved artifact is caught by
   `APPROVED_CONTENT_CHANGED`; the review that justifies it never is. This is the most consequential finding of
   the run and it is not a documentation defect.
2. **`check design` requires a section two of its contracts disagree about.** It fails with
   `MISSING_FIELD` for "Open decisions". `docs/artifacts.md:97` lists it; `skill/references/02-design.md` lists
   nine fields and never mentions it, and neither does `skill/templates/design.md`. The checker agrees with the
   page a user does not read.
3. **The NFR table is certified without being read.** Rows are counted by lines starting with `|`, so a cell
   wrapped across two lines produces a row the gate counts and never parses. Two rows passed the check and
   rendered truncated.
4. **Three corrections reported by the author never reached the file.** In phase 1 the parent announced fixes
   whose multi-line patterns had not matched; `check` stayed green and only the independent reviewer found that
   the metric still said three hours against a cost of six. The method has no defence against this except the
   reviewer, and that is worth knowing.
5. **Sixteen review runs were needed to converge a one-page brief**, against nine for the design. The brief is
   prose about a product that does not exist yet; every sentence is checkable only against another sentence.
6. **A correction that duplicates a paragraph passes `check`.** A partial edit left a duplicated TCO paragraph
   and a duplicated pair of exclusions; the tool accepted them, and the reviewer counted them.
7. **The estimate's stress case and the proposal's payment base both went stale after a repricing.** Both were
   caught by reviewers, not by the arithmetic gate, because each figure was individually correct.

## The §17 table, carried

Seven rows keep §17's wording so the three pages compare. One row could not be answered by this run; it is
replaced by three measures, and the replacement is listed under `Departures`.

| Metric | Target | This run |
|---|---|---|
| Phases skipped | 0 | **0** |
| Gate findings that were material | At least 1 per project | **22** across the four terminal reviews |
| Gate findings that were noise | Less than half | **0 of 22** — every finding named the sentence it changed |
| User can explain the price in two minutes | Yes | **Yes**, once the price was printed as three summable lines; **no** before that, when 138.5 hours at 500 did not produce 108,030 |
| Artifacts consistent after changes | Yes | **Yes at the end, not during**: three corrections never reached the file, and one duplicated a paragraph. Only the reviewer noticed |
| Skill loaded correctly in two harnesses | Yes | **Not verified** — one harness, one session |
| Turns per phase (median) | Record, do not optimize yet | **16 / 9 / 5 / 4** review runs, and 2 complete revocation cycles |
| Light reviews that escalated | Record the trigger | **7 of 13 light passes escalated**: five on a `high` finding, two on "scope not in the estimate". The triggers fired correctly every time |

### Departures

§17 was written for a run with no CLI at all: its step 3 says "The method must stand with no CLI at
all: do not use `funky-cli` or `funky pipeline`." Of its eight rows, one asks for a second harness this run did
not have. That row is replaced by three measures this run can carry. The RFC is corrected by a dated `## Errata`,
not rewritten.

| Departed row | Replaced by | Result |
|---|---|---|
| "Skill loaded correctly in two harnesses" | `check` refusals a reviewer had to work around | **One**: `MISSING_FIELD` for a section two contracts disagree about |
| (as above) | Hand edits to `.funky-forge/` | **None.** Every write was a command |
| (as above) | Commands that could not run without a flag the method does not document | **None**, and one command did something the method does not describe: `check` passing on a stale gate report |

## What the run cost

Sixteen review runs for the first phase, nine for the second, five for the third, four for the fourth: **34
independent reviews** for a five-week engagement whose whole product is four documents. The method says every
phase gets an independent review and does not say how many, and this run answers that question with a number it
had to discover by doing it.

The pattern is regular and worth recording: **the first fix is rarely the last**. Most of the twenty-two
findings were in sentences written to correct an earlier finding, and each phase's last two rounds priced
sentences, not features.

## Not verified

- **Skill loaded in a second harness.** One session, one harness.
- **The client's rate, budget and appetite.** 500 MXN an hour is a declared reference; no client saw this
  proposal.
- **The vendor's export.** The five columns and the 04:30 arrival are week-one checks in the documents,
  asserted nowhere.
- **The four-week measurement.** No operation ran; the floor of twenty-three of twenty-four mornings is
  written, not observed.
- **Restore, retention deletes and the nightly copy.** Designed and priced, never executed.
- **The remaining `contract` findings about the tool** — the stale gate report, the "Open decisions" field,
  the wrapped table rows — are recorded here and belong in their own issues, not in this page.
