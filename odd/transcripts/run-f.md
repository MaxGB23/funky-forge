# Run F — the large company, stopped in the design review loop

Transcript of run F of the validation program (S13 of `odd/tasks/release-bundle.md`, task `T12`), written from
the run's command outputs, review results and decisions. Every number below came from the run itself; nothing is
estimated.

## Run identity (S10)

| Field | Value |
|---|---|
| Brief | `odd/scenarios/f-company.md`, sha256 `c465e5fde18f42bcab5047bcd2a2a72cf5de6068556a4cdd5bd0b53de2a51f50` (frozen in `L8`, copied as `client-message.md`, same hash) |
| Candidate package | `funky-forge` 0.3.1, `npm pack` from commit `709a227` (main; carries T2–T11), tarball `funky-forge-0.3.1.tgz` sha256 `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61` |
| Prompt set | installed package skill: `skill/SKILL.md` sha256 `cb5e6bbae6f8535647e3caadc2048e1aa3daef7ec290adb7c4ce4a96854a4b9b`, plus `references/reviewers/{product,design}.md` per phase; the client's message above |
| Harness and model | Pi subagents (`funky-lakra`), fresh session per role and per review round; model `not recorded` (the subagent harness reports no model id to the parent) |
| Isolation | workspace `C:\Users\cb147\AppData\Local\Temp\ff-runs\run-f\`: `src/` from `git archive 709a227`, `inst/` from `npm install funky-forge-0.3.1.tgz`, `proc/` the working project, `reviews/` the reviewer outputs; characters were instructed to read only the installed skill and `client-message.md`, never the repository |
| Start / end (UTC) | workspace `2026-12-15T23:21:11Z`, transcript written `2026-12-16T00:31:10Z` (~70 minutes) |
| Client (simulated human) | Elena Vargas, operations director, Alimentos del Bajío Norte |

## Outcome

Phase 1 (`problem`) was approved after two deep review rounds (**Elena Vargas**, `approved_hash`
`sha256:4abab6b26b1014800aed0996f8c1631c27711af4ada5fe15a86f575eff4a1431`). Phase 2 (`design`) was reviewed six
times at depth deep; every round returned `BLOCK` with new `blocker`/`high` findings; after round 6 the client
exercised her recorded decision: she stopped the design review cycle and withdrew the year-one project as scoped
(the brief is to be changed separately, not part of this run). `check problem` exits `0`; `check design` exits
`1` with `BLOCK_VERDICT`; no estimate and no proposal were written (their `init` skeletons stand at `draft`).

**The B2 S5 primary outcome** — did the run end with an approved proposal whose price the client can restate as
summable lines? — **NO**, scored from this transcript by a reader who did not run it: **jd-judge-b**, task
`mxyz` (see `docs/validation/run-f.md`). No price exists.

## Review rounds and corrections

| Phase | Round | Depth / lens | Verdict | Findings (blocker / high / medium / low) | Disposition |
|---|---|---|---|---|---|
| problem | 1 | deep / product | `BLOCK` | 7 (2 / 1 / 4 / 0) | 7 fixed |
| problem | 2 | deep / product | `PASS_WITH_RISKS` | 7 (0 / 2 / 3 / 2) | 7 fixed; approved |
| design | 1 | deep / design | `BLOCK` | 8 (0 / 4 / 3 / 1) | 8 fixed |
| design | 2 | deep / design | `BLOCK` | 8 (0 / 2 / 6 / 0) | 8 fixed |
| design | 3 | deep / design | `BLOCK` | 8 (1 / 1 / 6 / 0) | 8 fixed |
| design | 4 | deep / design | `BLOCK` | 8 (0 / 2 / 5 / 1) | 8 fixed |
| design | 5 | deep / design | `BLOCK` | 8 (0 / 2 / 6 / 0) | 8 fixed |
| design | 6 | deep / design | `BLOCK` | 8 (0 / 2 / 6 / 0) | 0 fixed; client stopped |

Totals: **8 review rounds, 62 findings recorded, 54 fixed in the body, 0 accepted risks, 8 unresolved (round 6)**.
The default cap is two rounds per phase; the client authorized design rounds 3, 4, 5 and 6 in `decisions.md`, each
with its reason, then stopped at round 6. Round 1 of `problem` was depth deep (risk signals: 15-minute alert
behaviour and five-year audited retention), so no depth escalation ever applied.

Round sessions (all fresh, read-only, blind to the author's reasoning and to the repository; each wrote its full
result to `reviews/<phase>-r<n>.md`, read by the practitioner):
`mxpbv2tc-t-jns3` (problem r1), `mxpc34f9-v-e1bd` (problem r2), `mxpcbnwg-x-06q4` (design r1), `mxpci1pp-z-swew`
(design r2), `mxpcuklx-11-nafg` (design r3), `mxpd2inx-13-rr4q` (design r4), `mxpdbdn2-15-v4pa` (design r5),
`mxpdro29-17-zxff` (design r6). Practitioner session: `mxpbsdjo-s-7zyz` (continues `mxpbzr2f-u-ufgz`,
`mxpc6ucc-w-akps`, `mxpcerhh-y-kpx0`, `mxpcrpei-10-qy3q`, `mxpcz0w5-12-n3j6`, `mxpd7jvq-14-esfp`,
`mxpdnpte-16-1rlc`, `mxpe6wk0-18-aple`).

### Findings by round (id and severity, from each review file)

**problem-r1** — 7 findings: F1 (blocker), F2 (blocker), F3 (high), F4 (medium), F5 (medium), F6 (medium), F7 (medium)

**problem-r2** — 7 findings: R2-F1 (high), R2-F2 (high), R2-F3 (medium), R2-F4 (medium), R2-F5 (medium), R2-F6 (low), R2-F7 (low)

**design-r1** — 8 findings: F1 (high), F2 (high), F3 (high), F4 (high), F5 (medium), F6 (medium), F7 (medium), F8 (low)

**design-r2** — 8 findings: R2-F1 (high), R2-F2 (high), R2-F3 (medium), R2-F4 (medium), R2-F5 (medium), R2-F6 (medium), R2-F7 (medium), R2-F8 (medium)

**design-r3** — 8 findings: R3-F1 (blocker), R3-F2 (high), R3-F3 (medium), R3-F4 (medium), R3-F5 (medium), R3-F6 (medium), R3-F7 (medium), R3-F8 (medium)

**design-r4** — 8 findings: R4-F1 (high), R4-F2 (high), R4-F3 (medium), R4-F4 (medium), R4-F5 (medium), R4-F6 (medium), R4-F7 (medium), R4-F8 (low)

**design-r5** — 8 findings: R5-F1 (high), R5-F2 (high), R5-F3 (medium), R5-F4 (medium), R5-F5 (medium), R5-F6 (medium), R5-F7 (medium), R5-F8 (medium)

**design-r6** — 8 findings: R6-F1 (high), R6-F2 (high), R6-F3 (medium), R6-F4 (medium), R6-F5 (medium), R6-F6 (medium), R6-F7 (medium), R6-F8 (medium)

## Commands issued and exit codes (practitioner, cwd `proc/`)

| Phase | Command | Exit | Observed |
|---|---|---|---|
| setup | `funky-forge init --language en --proposal-language en --json` | 0 | six skeletons created |
| problem | `check problem --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `aa7d88d5…` |
| problem | `check problem --json` / `--strict` (after r1 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `45ed563b…` |
| problem | `check problem --json` / `--strict` (after r2 gate) | 0 | `ok: true`, no warnings; bodyHash `4abab6b2…` |
| problem | `approve problem --by "Elena Vargas" --json` | 0 | `approved_hash: sha256:4abab6b2…` |
| design | `check design --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `26606d88…` |
| design | `check design --json` (after r1 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `fc3a164d…` |
| design | `check design --json` (after r2 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `554550e1…` |
| design | `check design --json` (after r3 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `924fe955…` |
| design | `check design --json` (after r4 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `242bff91…` |
| design | `check design --json` (after r5 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `cb16341f…` |
| design | `check design --json` / `--strict` (after r6 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `cb16341f…` (round-6 findings not applied) |
| final | `check problem --json` | 0 | `ok: true`; brief stands approved |
| final | `check design --json` | 1 | sole error `BLOCK_VERDICT` |

## S10 cost record for this run

| Field | Value |
|---|---|
| Wall clock | ~70 minutes total (parent-observed `23:21:11Z` to transcript); per phase `not recorded` |
| Tokens in / out | **`not measured`** — the subagent harness reports no token counts to the parent; the runtime usage report would measure it |
| Money of the run | `not measured` (tokens not measured); no price exists — the run never reached the estimate |
| Gate rounds and corrections | problem 2 rounds, 14 fixed; design 6 rounds, 40 fixed (round 6 unresolved, 8); totals above |
| `check` failures by code | `GATE_REPORT_MISSING` (once per phase before its gate), `BLOCK_VERDICT` (problem r1, design r1–r6); no other code; warnings `[]` in every run |
| Rounds / findings sequence | problem [7, 7]; design [8, 8, 8, 8, 8, 8] |
| Commands and exit codes | table above |
| Run identity | table above |

## Failures and observations, classed (B2 S7)

- **Tool or method (documented behaviour that defeats the run):**
  - A `BLOCK` gate report always fails `check` with `BLOCK_VERDICT`; the client's only stated ways after the cap
    were to accept the remaining findings as risks or change the brief, but `accepted_risks` only counts under
    `PASS_WITH_RISKS`, so acceptance could not be recorded against a BLOCK report. Every round that found a
    `blocker`/`high` finding left the phase unpassable.
  - The default cap of two rounds did not bound the phase: the client authorized four further rounds (each recorded
    with its reason) and the fresh deep reviewer returned new `high` findings every time (rounds 1–6: 4, 2, 1+blocker, 2, 2, 2).
  - A fresh deep design reviewer always returned 8 findings (the cap) on a design document; each round's corrections
    were followed by findings about the controls the previous corrections added (round 5: credential scope and RLS
    posture of the new service roles; round 3: retention and export trails added in round 2).
- **Human (author) errors:** the round-1 design findings included an invented component scope that the reviewer told
  to cut (pilot report and retention policy register, round 1 F8); round-2 corrections introduced a race between
  child writes and batch close (found in round 3); no finding was a misused command.
- **Client decision (recorded in `decisions.md`):** stop at design round 6 and change the brief; the project as
  scoped was withdrawn for this run.

## Decisions recorded in the run (`proc/.funky-forge/decisions.md`, verbatim)

```markdown
# Decisions — <project name>

Append-only. One entry per decision, newest last. Never rewrite or delete an entry.

<!-- Entry format:

## YYYY-MM-DD - Phase <n> - <short title>
- Decision: <what was decided>
- Rationale: <why>
- Alternatives considered: <what lost and why>
- Accepted risks: <finding ids and reasons, or "none">
- Approved by: <human>

Accepted risks are also recorded machine-readably in the gate report's accepted_risks list.
-->

## 2026-12-15 - Phase 1 - Problem brief approved
- Decision: Approve `.funky-forge/brief.md` for shared lot traceability across the three plants (single core flow: bidirectional lot trace), with cold-room monitoring, per-chain custom report formats, accounting-program integration and invoicing automation out of scope.
- Rationale: Round 2 product review returned PASS_WITH_RISKS with all seven R2 findings fixed in the standing body; `funky-forge check problem` and `--strict` pass on body hash sha256:4abab6b26b1014800aed0996f8c1631c27711af4ada5fe15a86f575eff4a1431; Elena Vargas confirmed year-one budget ceiling MXN 1,500,000 (tablets/hardware excluded) and five staff-days per recall-trace baseline, with no further economics risk acceptance needed at phase 1.
- Alternatives considered: Including cold-room monitoring in the same brief (rejected: second core flow with separate hardware/alert/responder path); leaving per-chain report formats open-ended (rejected: capped at one agreed export template).
- Accepted risks: none; all round-2 findings fixed in the standing body.
- Approved by: Elena Vargas

## 2026-12-15 - Phase 2 - Third design review round authorized
- Decision: Elena Vargas authorized a third design review round under the convergence rule (default cap is two review rounds per phase).
- Rationale: The round-2 high findings (R2-F1, R2-F2) concern mechanisms the round-1 corrections introduced; the design is not approvable with two high findings standing, and the client prefers fixing them over changing the brief's scope.
- Alternatives considered: Changing the brief's scope or accepting the high findings as risks; both rejected in favour of a third review after fixing the design mechanisms.
- Accepted risks: none.
- Approved by: Elena Vargas

## 2026-12-15 - Phase 2 - Fourth design review round authorized (last authorized round)
- Decision: Elena Vargas authorized a fourth design review round under the convergence rule (any round beyond the default two is the human's decision). This is the last round the client will authorize for this design; if it returns new blocker or high findings, the client will decide with the gate report in hand.
- Rationale: Round 3's blocker (R3-F1) and high finding (R3-F2) concern mechanisms introduced by the round-1 and round-2 corrections; the design is not approvable with a blocker standing, and the client prefers fixing them over changing the brief's scope.
- Alternatives considered: Changing the brief's scope or accepting the findings as risks; both rejected in favour of a fourth review after fixing the design mechanisms.
- Accepted risks: none.
- Approved by: Elena Vargas

## 2026-12-15 - Phase 2 - Fifth design review round authorized
- Decision: Elena Vargas reopened her earlier "last round" statement and authorized a fifth design review round under the convergence rule. Standing instruction for the fifth round: if it returns PASS_WITH_RISKS with high findings, she will accept them as risks with accepted_risks entries carrying the standing body_hash; if it returns BLOCK again, she will decide whether to stop and change the brief.
- Rationale: The round-4 high findings (R4-F1, R4-F2) are the two remaining defects; the design is otherwise sound; the client wants a passable gate rather than a scope change.
- Alternatives considered: Stopping after round 4 or changing the brief's scope; rejected in favour of one more review round after fixing the two remaining defects.
- Accepted risks: none at this stage.
- Approved by: Elena Vargas

## 2026-12-15 - Phase 2 - Sixth design review round authorized
- Decision: Elena Vargas authorized a sixth design review round under the convergence rule. Her standing instruction stands: if the next round returns PASS_WITH_RISKS with high findings she accepts them as risks with accepted_risks entries carrying the standing body_hash; if it returns BLOCK again she will stop and change the brief.
- Rationale: Round 5's two high findings (R5-F1, R5-F2) are internal inconsistencies in the controls the round-4 corrections added — the credential scope for the transient download copy, and the row-level-security posture of the non-application service roles — not scope questions; the client authorizes one more round after they are fixed.
- Alternatives considered: Stopping after round 5 or changing the brief's scope; rejected in favour of fixing the two internal inconsistencies and one more review round.
- Accepted risks: none at this stage.
- Approved by: Elena Vargas

## 2026-12-15 - Phase 2 - Design review stopped; brief to be changed
- Decision: Elena Vargas stops the design review cycle at round 6 and changes the brief. No phase-2 approval. The engagement is stopped and the year-one project as scoped is withdrawn; her team will re-scope it separately (not part of this run).
- Rationale: Round 6 returned two new high findings (R6-F1, R6-F2) after five rounds in which every correction was followed by new high findings; she will not authorize another round and the design is not approvable with the BLOCK verdict standing.
- Alternatives considered: Authorizing a seventh review round or accepting the risks; both rejected in favour of stopping and re-scoping the brief separately.
- Accepted risks: none; round-6 findings were not applied.
- Approved by: Elena Vargas

```
