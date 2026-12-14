# release-bundle — the whole improvement set, one release, only with every test and evidence green

Issues #109 and #106, backlog rows B1, B2, B8, B11, B12 and B14, and the three tool defects run D reproduced. The
plan the owner approved on 2026-12-14 (`L1`); nothing here releases until every task closes with its checks and
evidence recorded (`S1`).

## Specs

**S1 — the release policy, the owner's words.** «release unicamente con todas las pruebas pasadas, es la
evidencia mas importante, ademas una release requiere tiempo, lanzaremos el conjunto entero de mejoras». One
release carries the whole set and no partial release exists: the tag is pushed only when every `T*` row below is
done, `node --test` and `npm run pack:check` are green on the tagged commit (`AGENTS.md`), and the validation pages
and the measurement table exist.

**S2 — the order, the owner's words.** «dale, vamos con ese orden, prepara el plan, y lanza funky judge, es vital
jueces para planes, afirmaciones, etc, y rdd siempre activo. Todo esto es un flujo robusto para evitar problemas,
salen antes de implementar, perfecto para evitar deuda futura». Five steps in this order: (1) the rate rule
(#109); (2) the gate-report format (#106, B8, B11, B12) and the three tool defects; (3) the B1 stopping rule and
the B14 record; (4) the backlog cleanup and B2's record; (5) runs F and G, then the release. Every source change
runs RDD (`assess`, and the native review when due; the switch is never disabled), every claim-bearing change
passes `J2` before its pull request opens, and this plan passes `J1` before the first source write.

**S3 — the rate rule (#109): the vendor's decision, recorded.** With no market source, the method stops
dead-ending: `hourly_rate` is the vendor's decision, recorded in `.funky-forge/assumptions.md` with its basis (a
target income, billable hours, a floor) in the template's own `## Rate basis` section
(`skill/templates/assumptions.md:21-24`) and `hourly_rate_source: user-provided`
(`skill/references/schemas/estimation.md:41`); the skill asks the human for that decision instead of declaring
`unknown` and stopping. `hourly_rate: unknown` stays only while the human has not decided, and `check` keeps
answering `RATE_MISSING` (`src/lib/estimate.js:47-50`, `tests/calc.test.js:190-196`). Transparency rides on the
table `calc` already renders: the rate, contingency, margin, expected price and range
(`skill/references/schemas/estimation.md:77-78`). Surfaces: `skill/references/revision.md:175` (the Fallback row
"No rate research: `hourly_rate` stays `unknown`, the estimate cannot be approved"),
`skill/references/03-estimate.md:84-91` (the Rate rule), `skill/references/schemas/estimation.md:40-49`,
`skill/templates/assumptions.md:21-24`, `skill/references/reviewers/commercial.md:30` (lens 4 asks whether the
range is defensible from the stated assumptions and dated sources — it gains the recorded vendor decision). No
CLI code changes: the tool already requires a positive numeric rate (`src/lib/estimate.js:47-50`) and warns
`MARKET_REFS_MISSING` only for `market-reference` (`src/lib/crosscheck.js:195-198`).

**S4 — the rule's evidence.** Run E's estimate phase is replayed offline under S3: a fresh practitioner records
an explicit rate decision with its basis, `calc` prices it, `check estimate` exits `0`, and a fresh commercial
reviewer returns no finding against the rate; the result is an addendum to `docs/validation/run-e.md` written
from the transcript, with `not measured` wherever the runtime reported nothing.

**S5 — the report names the body it reviewed; the approval binds the body that stands (#106).** A gate report
keeps recording the fingerprint of the body its latest round reviewed (`odd/tasks/gate-report-binding.md:8-12`).
`check` no longer raises `GATE_REPORT_STALE` when the standing body hashes differently — the comparison at
`src/lib/evaluate.js:68-76` is removed — because applying a review's findings moves the body and the report must
not have to lie about what the reviewer read. The standing body is bound by `approved_hash`: `approve` writes it
and `APPROVED_CONTENT_CHANGED` re-verifies it (`src/lib/artifact.js:68-78`). The tests that pin the error
(`tests/check.test.js:279-295`, the order assertion at `tests/check.test.js:341`, and
`tests/approve.test.js:595-616`) are replaced by tests proving that a report naming an older body passes `check`,
does not block `approve`, and that `approve` binds the standing body. This supersedes `S2` of
`odd/tasks/gate-report-binding.md` (`:20`); that record stays frozen.

**S6 — per-round binding of acceptances (B11).** Every `accepted_risks` entry carries `body_hash`, the same shape
as `artifact_hash` (`APPROVED_HASH`, `src/lib/artifact.js:11`): the fingerprint of the body whose risk was
accepted. An entry satisfies a `blocker`/`high` finding only while its `body_hash` equals the standing body's hash
(`src/lib/gate.js:141-148`); once the body moves the entry is stale and the finding reports `RISK_NOT_ACCEPTED`
until a new entry is signed for the standing body. A re-acceptance is the entry whose `body_hash` names the
standing body; a stale one names another body and stays in the file as history. An entry without a well-formed
`body_hash` is `GATE_REPORT_MALFORMED`. This closes the defect `odd/backlog.md:112-123` records: an acceptance a
human signed for an older body no longer satisfies the newer one.

**S7 — the three defects run D reproduced.** (a) *Resolved findings:* under `PASS_WITH_RISKS`, a `blocker`/`high`
finding whose block carries `- Decision: fixed in a later revision` (`skill/references/revision.md:117`) needs no
`accepted_risks` entry; the parser reads the decision from the finding's block (its `###` heading to the next
heading), and a finding neither resolved nor accepted stays `RISK_NOT_ACCEPTED`. (b) *Heading message:* the
`GATE_REPORT_MALFORMED` message at `src/lib/gate.js:114` names the forms the regex at `src/lib/gate.js:13`
accepts, `### F<id> - Severity: <level>` and `### R<round>-F<id> - Severity: <level>`, and
`skill/references/schemas/artifacts.md:75-79` gains the round-prefixed form already documented at
`skill/references/revision.md:124`. (c) *`assumptions.md`:* the skill stops describing it as an input nobody
writes: `init` creates it (`src/commands/init.js:19,69-72`) and phases read and update it; the wording is made
consistent at `skill/references/00-map.md:12`, `01-problem.md:10`, `02-design.md:9`, `03-estimate.md:10`, where
`docs/validation/run-e.md:90-91` recorded the divergence.

**S8 — format markers and the compatibility policy (B12, B8).** A gate-report frontmatter carries `schema` and
`method_version` — the two markers artifacts carry (`skill/references/schemas/artifacts.md:9,18`) — and the tool
requires the values it knows (`src/lib/artifact.js:9-10`, both `1`); a missing or different value is
`SCHEMA_UNSUPPORTED` / `METHOD_VERSION_UNSUPPORTED` (`src/lib/artifact.js:36-37`). The policy is written once in
`docs/artifacts.md` (`## Format versions`) and referenced from `docs/release.md`: a file whose marker is missing or
unsupported is refused, never warned; no dual-shape reading and no automatic migration; the refusal names the
file, the value found, the value supported, and the action; `schema` moves when the shape of one file kind changes
incompatibly, `method_version` when the method's contract changes incompatibly. A report written before this
release carries neither marker and is refused until its phase is reviewed again and a report is recorded in the
current shape; `docs/releases/0.4.0.md` states that upgrade step. This is the policy's first use on gate reports,
the row `odd/backlog.md:91` records.

**S9 — the stopping rule (B1).** `skill/references/revision.md` `## Convergence` (`:144-150`) becomes the rule for
every round: the default cap is **two review rounds per phase**; a third round and any further one is the human's
decision, recorded in the project's `decisions.md` with its reason; a phase stops when a round returns no new
`blocker`/`high` finding (earlier ones resolved or accepted). It covers `PASS_WITH_RISKS` rounds, where
`:146-150` covers only two `BLOCK`s; a feature document records the cap for its own rounds. The numbers it rests
on: run C's 16/9/5/4 = 34 reviews (`docs/validation/project-c.md:34-37,115`); run D's 1/2/2/2 = 7 rounds
(`docs/validation/run-d.md:21`); run E's 1/2 with the estimate stopped (`docs/validation/run-e.md:14-18`). The
judge family's two-round cap counts judged plan and claim rounds, a different instrument, and both leave the third
round to the human — neither yields; the record says so (`odd/backlog.md:19`).

**S10 — the cost record (B14).** A run records, per phase and per review round: wall clock; tokens in and out
**read from the runtime and never estimated**, with the command recorded, and `not measured` written plainly with
what would measure it when the runtime reports nothing; money at a declared rate; `check` failures by error code;
rounds per phase with the findings sequence; the commands issued and their exit codes; the run identity (brief
hash, package version, harness and model, prompt set). The record lands in `docs/validation/index.md`, the
measurement page B2 S8 named (`odd/tasks/b2-simulated-runs.md:36-39`). It is written now and captured by F and G;
D and E are not retrofitted, and their counts and wall clock go in as recorded, tokens and money `not measured`
(`docs/validation/run-d.md:26-28`, `docs/validation/run-e.md:81`).

**S11 — B2's record is completed.** `odd/tasks/b2-simulated-runs.md` records the commit that holds each task's
evidence, or says plainly that the run left none (D and E ran in isolated temporary directories, not committed),
and its `J2` (`:54`) runs against the pages and the pull-request bodies with its adjudication in the log.
`docs/validation/index.md` carries the cost table (`odd/tasks/b2-simulated-runs.md:36-39`).

**S12 — the backlog stops carrying closed work.** In `odd/backlog.md`, B5 (#80 closed, the rule lives at
`skill/SKILL.md:76-80`), B6 (#73, #74, #77 and #78 closed; #73 shipped in `docs/releases/0.3.1.md:1-6,44`) and B9
(#101 closed, the test at `tests/docs.test.js:108`) are removed with a line saying why; B1's premise that the
method "never says when to stop" is corrected against `skill/references/revision.md:144-150`; the rows this plan
delivers (B1, B8, B11, B12, B14, and B2's remainder) point at this document. Issue states read from the GitHub API
on 2026-12-14 (`L2`).

**S13 — runs F and G share the instrument D and E used.** F is the large company, G the domain expert from another
field, the two B2 deferred (`odd/tasks/b2-simulated-runs.md:8-9`). They bind B2's rules: the brief is frozen and
committed before its run and a blind judge reads it for leaks (`odd/tasks/b2-simulated-runs.md:18-21`); the
character reads the brief and nothing else about this repository (`:11-14`); it gets the installed package and its
skill in an isolated directory (`:15-17`); each phase's review comes from a fresh session that never saw the
author's reasoning (`docs/validation/run-d.md:4-6`); the page is written from the transcript with failures classed
human or tool (`odd/tasks/b2-simulated-runs.md:32-35`) and claims only what the run reached (`:36-39`). Both pages
are `docs/validation/run-f.md` and `run-g.md`.

**S14 — run G's shape and measures.** G runs shape (b): the domain expert holds knowledge the agent lacks, so the
human contributes the facts rather than carrying the method. What is measured: human-contributed facts in the
assumptions register; the precision of the `not_verified` list; price movement across rounds; and whether the human
can restate why the price is what it is. Transcript provenance is audited: every estimate assumption traces to the
brief or to a human turn, never to an agent turn; unprompted method vocabulary from the human marks a leaked
prior. Error codes are not G's measure: the human never sees them.

**S15 — the release.** One release, version `0.4.0`: the gate-report shape of S5–S8 is incompatible with 0.3.x
gate reports (S8) and the manifest stands at `0.3.1` (`package.json:3`). The version lives where the suite already
binds it — `package.json` and `skill/SKILL.md` (`tests/skill.test.js:78-90`) — and the release-guard requires tag
and manifest to agree (`docs/release.md:42-44`). `docs/releases/0.4.0.md` is written before the tag and judged by
`J4`; the tag is pushed only after S1 holds; the sequence is `.agents/skills/release/SKILL.md`: CI stages over
OIDC, the owner approves with 2FA, the agent verifies what users get and publishes the GitHub Release after the
approval (`docs/release.md:3-6`).

**S16 — out of scope.** B3 (one human sentence per error code), B4 (one output shape across commands), B7 (a
second harness) and B10 (the vocabulary glossary) are not tasks of this plan: the approved order named the five
steps of S2 and none of them. They remain rows of `odd/backlog.md`.

## Tasks

| Id | Spec | Route | What | Commit |
|---|---|---|---|---|
| T1 | S3 | inline | The rate rule in the skill: `revision.md:175`, `03-estimate.md:84-91`, `schemas/estimation.md:40-49`, `templates/assumptions.md:21-24`, `reviewers/commercial.md:30` | — |
| T2 | S4 | funky-lakra, isolated `$TEMP` | Replay run E's estimate phase offline under S3 and record the addendum in `docs/validation/run-e.md` | — |
| T3 | S5, S6, S7, S8 | inline, test-first | RED tests: an older reviewed hash passes `check` and does not block `approve`; an acceptance expires with its body; a resolved high finding needs no acceptance and an unresolved one does; a malformed heading message names both forms; a report without the markers is refused | — |
| T4 | S5, S6, S7, S8 | inline, test-first | `src/lib/gate.js`, `src/lib/evaluate.js`, `src/lib/artifact.js`: markers, `body_hash` on acceptances, resolved findings, remove `GATE_REPORT_STALE` | — |
| T5 | S7, S8 | inline | Skill surfaces of the format change: `SKILL.md:75`, `revision.md:66,78-81,106,113-126`, `schemas/artifacts.md:58-97`, `00-map.md:12`, `01-problem.md:10`, `02-design.md:9`, `03-estimate.md:10` | — |
| T6 | S5, S8 | inline | `docs/artifacts.md:57-137` with the `## Format versions` policy, `docs/cli.md:68-117`, `docs/method.md:27-29`, the cross-reference in `docs/release.md` | — |
| T7 | S9 | inline | The stopping rule in `skill/references/revision.md` `## Convergence` (`:144-150`), with the C/D/E numbers | — |
| T8 | S12 | inline | Backlog cleanup in `odd/backlog.md`: remove B5, B6, B9; correct B1; point delivered rows at this document | — |
| T9 | S11 | inline + `SINGLE` judge | Complete B2's record: the commits of `odd/tasks/b2-simulated-runs.md` and its `J2` round with adjudication | — |
| T10 | S13 | inline + blind judge | Author and freeze the briefs for F (`odd/scenarios/f-*.md`) and G (`odd/scenarios/g-*.md`); a blind judge reads each for the B2 S4 leaks; hashes recorded in the log before any run | — |
| T11 | S10, S13 | funky-lakra, isolated `$TEMP` | Run F — the large company — and publish `docs/validation/run-f.md` with the S10 record | — |
| T12 | S10, S13, S14 | funky-lakra, isolated `$TEMP` | Run G — the domain expert, shape (b) — and publish `docs/validation/run-g.md` with the S10 record and S14 measures | — |
| T13 | S10, S11, S13 | inline | `docs/validation/index.md`: F and G rows and the cost table for C, D, E, F and G in the S10 fields | — |
| T14 | S15 | inline + owner 2FA | Version `0.4.0` in `package.json`, `skill/SKILL.md` and the `docs/cli.md` captures; `docs/releases/0.4.0.md`; `J4` before the tag; the release sequence | — |
| `J1` | S1-S16 | `PAIR`, two blind judges | Judgment: `before-code` on this plan before the first source write | — |
| `J2` | S1-S16 | `PAIR` | Judgment: `open-change` on each pull request's claims before it opens | — |
| `J3` | S1-S16 | `SINGLE` | Judgment: closing audit when every `T*` row is done | — |
| `J4` | S15 | `SINGLE` | Judgment: `open-change` on `docs/releases/0.4.0.md` before the tag | — |

## Log

**L1** — the owner, verbatim, on 2026-12-14: «release unicamente con todas las pruebas pasadas, es la evidencia
mas importante, ademas una release requiere tiempo, lanzaremos el conjunto entero de mejoras. Delega un subagente
a que explore y nos de recomendaciones para el resto de decisiones, necesitamos ver el estado real, no asumir algo
sin evidencia». On the five-step order the parent proposed: «dale, vamos con ese orden, prepara el plan, y lanza
funky judge, es vital jueces para planes, afirmaciones, etc, y rdd siempre activo. Todo esto es un flujo robusto
para evitar problemas, salen antes de implementar, perfecto para evitar deuda futura».

**L2** — what this plan rests on, read at `07f8ae6`. The read-only audit `mxnuo6wc-1-o6s0` (`gentle-ai-explore`;
mirrored in memory obs 1943) verified the defect surfaces; the issue states were read from the GitHub API on
2026-12-14: #109 open with `status:approved`, #106 open unlabelled, and #73, #74, #77, #78, #80, #82 and #101
closed. The decisions this log takes rather than asks:

- **#109** — the approved order (step 1) adopted the recommendation presented: option (a) of the issue — the rate
  is the vendor's decision, recorded with its basis — refined with option (c)'s transparency, the estimate
  already printing the rate and the range (`skill/references/schemas/estimation.md:77-78`). No CLI change: the
  tool's `RATE_MISSING` is the rule that the human has not decided yet.
- **#106** — option 1 of the issue: the report names what it reviewed and `approved_hash` binds the standing body.
  It supersedes `S2` of `odd/tasks/gate-report-binding.md` and retires `GATE_REPORT_STALE`.
- **B11** — an acceptance names the body it was signed for (`body_hash`), so moving the body expires it.
- **B12 and B8** — gate reports gain `schema` and `method_version`; the format policy is written once in
  `docs/artifacts.md`. The refusal was chosen over a legacy warning because a gate report records a review that
  happened on one body; reading it under another shape would be a claim nobody checked.
- **B1** — the cap is two rounds per phase, the third the human's decision: D (`1/2/2/2`) and E (`1/2`) both
  stopped inside two, and C's `16/9/5/4` is the pain the rule answers.
- **Scope** — B3, B4, B7 and B10 stay in the backlog (S16): the approved order named five steps and none of them.
- **Release** — `0.4.0`, one release for the whole set (S1, S15).
