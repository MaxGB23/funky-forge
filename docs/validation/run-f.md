# Run F — the large company, stopped in the design review loop

A simulated run on the candidate package: a fresh developer session planned a food company's project through
`funky-forge`, every review coming from a fresh session that never saw the author's reasoning. It is the largest
size the method has been asked to carry: three plants, 130 people, about 480 products, twelve trucks, about 90M MXN
a year. The transcript is `odd/transcripts/run-f.md`.

## Scenario and identity (S10)

| Field | Value |
|---|---|
| Brief | `odd/scenarios/f-company.md`, sha256 `c465e5fde18f42bcab5047bcd2a2a72cf5de6068556a4cdd5bd0b53de2a51f50`, frozen and leak-judged before the run (`odd/tasks/release-bundle.md` L8) |
| Client (simulated human) | Elena Vargas, operations director, Alimentos del Bajío Norte |
| Package | `funky-forge` 0.3.1, tarball `funky-forge-0.3.1.tgz` sha256 `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61` from commit `709a227` (carries T2–T11) |
| Harness and model | Pi subagents (`funky-lakra`), fresh session per role and per review round; model `not recorded` |
| Isolation | workspace `C:\Users\cb147\AppData\Local\Temp\ff-runs\run-f\`, installed package and client message only; characters read nothing of this repository |
| Wall clock | ~70 minutes total (`23:21:11Z` to `00:31:10Z`); per phase `not recorded` |

## Outcome

Phase 1 (`problem`) was approved after two deep review rounds (Elena Vargas, `approved_hash` `sha256:4abab6b2…`).
Phase 2 (`design`) was reviewed **six times** at depth deep; every round returned `BLOCK` with new `blocker`/`high`
findings; after round 6 the client exercised her recorded decision, stopped the design review cycle and withdrew
the year-one project as scoped (the brief is to be changed separately). `check problem` exits `0`; `check design`
exits `1` with `BLOCK_VERDICT`. No estimate and no proposal exist (their `init` skeletons stand at `draft`).

**B2 S5 primary outcome — NO.** Scored from the transcript by a reader who did not run the run: `jd-judge-b`, task
`mxpeaifr-19-texq` (`odd/transcripts/run-f.md:28-29`), because only the problem brief was approved and no price was
ever produced (`:21-26`).

## Cost record (S10)

| Field | Value |
|---|---|
| Review rounds | problem 2; design 6 — 8 rounds |
| Findings sequence | problem [7, 7]; design [8, 8, 8, 8, 8, 8] — 62 findings, 54 fixed, 0 accepted risks, 8 unresolved (round 6) |
| Gate rounds and corrections | problem 2 rounds (2 corrections rounds, 14 fixed); design 6 rounds (40 fixed; round 6 left unresolved) |
| `check` failures by code | `GATE_REPORT_MISSING` (once per phase before its gate), `BLOCK_VERDICT` (problem r1, design r1–r6); warnings none |
| Tokens in / out | `not measured` — the subagent harness reports none; the runtime usage report would measure it |
| Money | `not measured` (tokens not measured); no price exists |
| Wall clock | ~70 minutes total; per phase `not recorded` |
| Commands and exit codes | `odd/transcripts/run-f.md` |

## What the reviews found, round by round

The problem phase's two rounds cut scope and named the testing ground: round 1 removed cold-room temperature
monitoring and invoicing from the year-one project (two invented must-haves) and set one metric over a random
monthly sample; round 2 added the second load-bearing assumption and the pilot thresholds.

The six design rounds all returned `BLOCK`. Each round's corrections were followed by findings about the controls
the previous corrections added:

- Round 1 removed two invented components (a pilot report and a retention policy register), and added verification
  cycle, non-backdating, retention, concurrency and export-trail mechanisms.
- Round 2 found the cross-plant duplicate-code ambiguity, DELETE grants still open, the correction read model and
  the export deletion trail.
- Round 3 returned one `blocker` (the retention job's database role and its grants) and one `high` (the export trail
  could not be read back); it added row-level security for plant isolation and per-row locking.
- Round 4 found plant ownership of rows not stamped, exported reports not reproducible, and the verifier independence
  boundary; it added triggers, an immutable export snapshot, prefix-scoped storage credentials and the sample-drawer
  role.
- Round 5's two `high` findings were internal inconsistencies in the round-4 controls: no credential could write the
  temporary download copy, and the service roles had no stated row-level-security posture.
- Round 6's two `high` findings were again omissions in the round-5 controls: the export row lacked the key of its
  temporary file, and `SupplierLot` was missing from the retention rule list. The client stopped here.

## Failures, classed

- **Tool or method.** A `verdict: BLOCK` gate report always fails `check` with `BLOCK_VERDICT`, and `accepted_risks`
  only counts under `PASS_WITH_RISKS`: the skill's rule that a human may accept remaining findings as risks after the
  cap could not be recorded against a BLOCK report. The default cap of two rounds did not bound the phase: the client
  authorized rounds 3–6, each with its reason in `decisions.md`, and a fresh deep reviewer kept returning new
  `high` findings (4, 2, 1+blocker, 2, 2, 2). A fresh deep reviewer always returned 8 findings (the cap) on this
  design; the design never reached a passable verdict.
- **Human (author) errors.** Corrections introduced new internal inconsistencies (round 5 and 6 findings were gaps
  in the controls added the round before); round 1's design had invented component scope. No command was misused.

## Decisions, risks and justifications

- Client authorizations for design rounds 3, 4, 5 and 6 are recorded in `decisions.md` with their reasons; the
  round-4 authorization came with a standing instruction that a `PASS_WITH_RISKS` round's `high` findings would be
  accepted as risks, and that a further `BLOCK` would end the cycle.
- Round 6's `high` findings remain unresolved in the standing design; no accepted risk was recorded.
- Failure class for the stop: tool or method (no passable path from `BLOCK` to acceptance) plus the client's
  decision to change the brief rather than pay for more rounds.

## Not verified

- Token and money cost: `not measured`; per-phase wall clock: `not recorded`.
- The reviewer outputs' full evidence text is not in the repository; the transcript keeps each round's finding ids,
  severities and dispositions (`odd/transcripts/run-f.md`), and the review files were kept in the offline mirror.
- The method was not carried past design: no estimate, no price, no proposal exists for this company.

## Sources

- Transcript: `odd/transcripts/run-f.md`.
- Brief: `odd/scenarios/f-company.md`.
