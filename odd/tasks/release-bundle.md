# release-bundle — the whole improvement set, one release, only with every test and evidence green

Issues #109 and #106, backlog rows B1, B2, B8, B11, B12 and B14, the two tool defects run D reproduced besides
#106, and the `assumptions.md` divergence run E recorded. The plan the owner approved on 2026-12-14 (`L1`);
nothing here releases until every task closes with its checks and evidence recorded (`S1`).

## Specs

**S1 — the release policy, the owner's words.** «release unicamente con todas las pruebas pasadas, es la
evidencia mas importante, ademas una release requiere tiempo, lanzaremos el conjunto entero de mejoras». One
release carries the whole set and no partial release exists: the tag is pushed by `T16` only after `T1`–`T15` are
done, `node --test` and `npm run pack:check` are green on the tagged commit (`AGENTS.md`), the validation pages and
the measurement table exist, and the release note has passed `J4`.

**S2 — the order, the owner's words.** «dale, vamos con ese orden, prepara el plan, y lanza funky judge, es vital
jueces para planes, afirmaciones, etc, y rdd siempre activo. Todo esto es un flujo robusto para evitar problemas,
salen antes de implementar, perfecto para evitar deuda futura». Five steps in this order, the order the parent
proposed and the owner adopted (`L2`): (1) the rate rule (#109); (2) the gate-report format (#106, B8, B11, B12)
and the tool defects; (3) the B1 stopping rule and the B14 record; (4) the backlog cleanup and B2's record;
(5) runs F and G, then the release. Every source change runs RDD (`assess`, and the native review when due; the
switch is never disabled), every claim-bearing change passes `J2` before its pull request opens, and this plan
passes `J1` before the first source write. Every work unit works under an issue the maintainer has labelled
`status:approved` before its pull request merges (`AGENTS.md` "Issue first, then wait"; `T1`).

**S3 — the rate rule (#109): the vendor's decision, recorded.** With no market source, the method stops
dead-ending: `hourly_rate` is the vendor's decision, recorded in `.funky-forge/assumptions.md` with its basis (a
target income, billable hours, a floor) in the template's own `## Rate basis` section
(`skill/templates/assumptions.md:21-24`) and `hourly_rate_source: user-provided`
(`skill/references/schemas/estimation.md:41`); the skill asks the human for that decision instead of declaring
`unknown` and stopping. `hourly_rate: unknown` stays only while the human has not decided, and `check` keeps
answering `RATE_MISSING` (`src/lib/estimate.js:47-50`, `tests/calc.test.js:190-196`). Transparency: once a rate
is decided, the table `calc` renders prints the rate, contingency, margin, expected price and range
(`skill/references/schemas/estimation.md:77-78`); while the rate is `unknown` `calc` reports `RATE_MISSING` and
prints no table (`src/commands/calc.js:55-57`), and no task asks for a formula over an unknown rate. Surfaces: `skill/references/revision.md:175` (the Fallback row
"No rate research: `hourly_rate` stays `unknown`, the estimate cannot be approved"),
`skill/references/03-estimate.md:84-91` (the Rate rule), `skill/references/schemas/estimation.md:40-49`,
`skill/templates/assumptions.md:21-24`, `skill/references/reviewers/commercial.md:30` (lens 4 asks whether the
range is defensible from the stated assumptions and dated sources — it gains the recorded vendor decision), and
the same fallback row in `docs/method.md:137`. No CLI code changes: the tool already requires a positive numeric
rate (`src/lib/estimate.js:47-50`) and warns `MARKET_REFS_MISSING` only for `market-reference`
(`src/lib/crosscheck.js:195-198`).

**S4 — the rule's evidence.** The distributor scenario is re-run offline from its frozen brief
(`odd/scenarios/e-distributor.md`) under S3 — the rate rule only; the stopping rule of S9 is exercised later by
F and G after `T8` — with a fresh practitioner and fresh review sessions, on the candidate tarball built from
the commit that carries `T2`, installed in an isolated directory. Its transcript is committed
(`odd/transcripts/run-e-rerun.md`) and its outcome is an addendum to `docs/validation/run-e.md` written from it:
an explicit rate decision with its basis, `calc` prices it, `check estimate` exits `0`, and a fresh commercial
reviewer raises no finding against the rate. It records the S10 fields like any new run, and `T14` adds its row
to the measurement table. Run E's own transcripts were never committed and its isolated directory is gone
(`L2`), so the re-run starts from the frozen brief, not from those artifacts.

**S5 — the report names the body it reviewed; the approval binds the body that stands (#106).** A gate report
keeps recording the fingerprint of the body its latest round reviewed (`odd/tasks/gate-report-binding.md:8-12`).
`check` no longer raises `GATE_REPORT_STALE` when the standing body hashes differently — the comparison at
`src/lib/evaluate.js:68-76` is removed — because applying a review's findings moves the body and the report must
not have to lie about what the reviewer read. The standing body is bound by `approved_hash`: `approve` writes it
and `APPROVED_CONTENT_CHANGED` re-verifies it (`src/lib/artifact.js:68-78`). The tests that pin the error
(`tests/check.test.js:279-295`, the order assertion at `tests/check.test.js:341`, and
`tests/approve.test.js:595-616`) are replaced by tests proving that a report naming an older body passes `check`,
does not block `approve`, and that `approve` binds the standing body. Invariant 1 of `docs/philosophy.md:58-59`
("a report with a wrong one blocks") is amended in the same change, with its reason written where the exception
applies (`docs/philosophy.md:51-52`): the report says what the reviewer read, `approved_hash` says what the human
approved. This supersedes `S2` of `odd/tasks/gate-report-binding.md` (`:20`); that record stays frozen.

**S6 — per-round binding of acceptances (B11).** Every `accepted_risks` entry carries `body_hash`, the same shape
as `artifact_hash` (`APPROVED_HASH`, `src/lib/artifact.js:11`): the fingerprint of the body whose risk was
accepted. An entry satisfies a `blocker`/`high` finding only while its `body_hash` equals the standing body's hash
(`src/lib/gate.js:141-148`); once the body moves the entry is stale and the finding reports `RISK_NOT_ACCEPTED`
until a new entry is signed for the standing body. A re-acceptance is the entry whose `body_hash` names the
standing body; a stale one names another body and stays in the file as history. An entry without a well-formed
`body_hash` is `GATE_REPORT_MALFORMED`. This closes the defect `odd/backlog.md:112-123` records: an acceptance a
human signed for an older body no longer satisfies the newer one.

**S7 — the three defects run D and E reproduced.** (a) *Resolved findings:* under `PASS_WITH_RISKS`, a
`blocker`/`high` finding whose block carries `- Decision: fixed in sha256:<64 lowercase hex>` — the fingerprint of
the body the fix stands on — needs no `accepted_risks` entry, and the decision satisfies the finding only while
that hash equals the standing body's hash, the same binding S6 gives an acceptance; the form documented at
`skill/references/revision.md:117` ("fixed in a later revision") gains the hash. The parser reads the decision
from the finding's block, which runs from its `###` heading to the next heading of level three or shallower
(`####` headings are notes inside the block, `skill/references/revision.md:120-121`). A `fixed in <value>` whose
value is not `sha256:<64 lowercase hex>` is `GATE_REPORT_MALFORMED`, the treatment S6 gives a malformed
`body_hash`. A finding neither resolved for the standing body nor accepted stays `RISK_NOT_ACCEPTED`. (b) *Heading message:* the `GATE_REPORT_MALFORMED`
message at `src/lib/gate.js:114` names the grammar the regex at `src/lib/gate.js:13` accepts —
`### [R<round>-]F<id> - Severity: <level>`, with an optional ` - <title>` tail in either hyphen — and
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
file, the value found, the value supported, and the action. The two messages at `src/lib/artifact.js:36-37` change
to carry all four (today `schema` lacks the action and `method_version` the found value) and a test pins their
content. `schema` moves when the shape of one file kind changes incompatibly, `method_version` when the method's
contract changes incompatibly. A report written before this release carries neither marker and is refused until
its phase is reviewed again and a report is recorded in the current shape; `docs/releases/0.4.0.md` states that
upgrade step. The rows this settles are `odd/backlog.md:91` (B8) and `:125` (B12).

**S9 — the stopping rule (B1).** `skill/references/revision.md` `## Convergence` (`:144-150`) becomes the rule for
every round: the default cap is **two review rounds per phase**; a third round and any further one is the human's
decision, recorded in the project's `decisions.md` with its reason; a phase stops when a round returns no new
`blocker`/`high` finding (earlier ones resolved or accepted). It covers `PASS_WITH_RISKS` rounds, where
`:146-150` covers only two `BLOCK`s; a feature document records the cap for its own rounds; the other two
copies of the old rule — `docs/method.md:125-128` ("a deep phase can take two or three") and the BLOCK-only
`## Convergence` at `docs/method.md:76-81` — are brought to the same rule. The numbers it rests
on: run C's 16/9/5/4 = 34 reviews (`docs/validation/project-c.md:34-37,115`); run D's 1/2/2/2 = 7 rounds
(`docs/validation/run-d.md:21-22`); run E's 1/2 with the estimate stopped (`docs/validation/run-e.md:14-18`). The
judge family's two-round cap counts judged plan and claim rounds, a different instrument, and both leave the third
round to the human; this plan takes that answer to the question `odd/backlog.md:19-21` leaves open, and `T9`
writes the answer into the backlog row's correction.

**S10 — the cost record (B14).** A run records, per phase and per review round: wall clock; tokens in and out
**read from the runtime and never estimated**, with the command recorded, and `not measured` written plainly with
what would measure it when the runtime reports nothing; money at a declared rate; how many gate rounds each
artifact took and how many corrections; `check` failures by error code; rounds per phase with the findings
sequence; the commands issued and their exit codes; the run identity (brief hash, package version, candidate
commit and tarball hash, harness and model, prompt set). A cell no run recorded reads `not recorded`; a measure
the runtime did not report reads `not measured`. The record lands in `docs/validation/index.md`, the measurement page B2 S8 named
(`odd/tasks/b2-simulated-runs.md:36-39`). It is written now and captured by F and G; D and E are not retrofitted:
their rounds and findings go in as their pages record them (`docs/validation/run-d.md:16-24`,
`docs/validation/run-e.md:14-18`), run D's wall clock is its one sitting (`docs/validation/run-d.md:26`), run E's
and run C's wall clock are `not recorded`, and tokens and money are `not measured` (`docs/validation/run-d.md:26-28,88`,
`docs/validation/run-e.md:81`).

**S11 — B2's record is completed.** `odd/tasks/b2-simulated-runs.md` records the commit that holds each task's
evidence, or says plainly that the task left none — D and E ran in isolated temporary directories that are gone,
and their transcripts were never committed (`L2`) — and its `J2` (`odd/tasks/b2-simulated-runs.md:54`) runs over
the pages and the pull-request bodies against what the repository holds, naming the missing transcripts as the
limit. `docs/validation/index.md` carries the cost table (`odd/tasks/b2-simulated-runs.md:36-39`).

**S12 — the backlog stops carrying closed work.** In `odd/backlog.md`, B5 (#80 closed, the rule lives at
`skill/SKILL.md:76-80`), B6 (#73, #74, #77 and #78 closed; #73 shipped in `docs/releases/0.3.1.md:1-6,44`) and B9
(#101 closed, the test at `tests/docs.test.js:108`) are removed with a line saying why; B1's premise that the
method "never says when to stop" is corrected against `skill/references/revision.md:144-150` and the cap answer;
the opening line that still waits behind #82 (`odd/backlog.md:8`) is corrected too; the rows this plan delivers
(B1, B8, B11, B12, B14, and B2's remainder) point at this document. Issue states read
from the GitHub API on 2026-12-14 (`L2`); the older repository rows that still say "parked by the owner" for #80
(`odd/backlog.md:79`) are stale records this task removes.

**S13 — runs F and G share the instrument D and E used, on the candidate package.** F is the large company, G the
domain expert from another field, the two B2 deferred (`odd/tasks/b2-simulated-runs.md:8-9`). Both run the
candidate package built from the commit that carries `T2`–`T11` (`npm pack`), installed in an isolated directory,
not a published version, so the evidence exercises S3–S9; the S10 run identity records its commit and tarball
hash. They bind B2's rules: the brief is frozen and committed before its run and a blind judge reads it for leaks
(`odd/tasks/b2-simulated-runs.md:18-21`); the character reads the brief and nothing else about this repository
(`:11-14`); it gets the installed package and its skill in an isolated directory (`:15-17`, the candidate tarball
above); each phase's review comes from a fresh session that never saw the author's reasoning
(`docs/validation/run-d.md:4-6`); each run commits its transcript (`odd/transcripts/run-f.md`,
`odd/transcripts/run-g.md`) before its page is written, so the B2 S5 primary outcome is scored from the
transcript by a reader who did not run the run, named in the page; the page is written from the transcript with
failures classed human or tool (`odd/tasks/b2-simulated-runs.md:32-35`), claims only what the run reached
(`:36-39`), and is linked from `docs/validation/index.md` in the same pull request (an unlinked page fails
`tests/docs.test.js:137-138`). Both pages are `docs/validation/run-f.md` and `run-g.md`.

**S14 — run G's design and measures.** G is designed so the domain expert holds knowledge the agent lacks: the
human contributes the facts rather than carrying the method. What is measured: the human-contributed facts in the
assumptions register and whether the estimate rests on them; every `not_verified` list of the run — each of the
four gate-report frontmatter lists and the `run-g.md` section — read against the artifacts: an entry naming a
fact an artifact already records is counted a defect, and the count is reported beside each list; price movement
across rounds; and whether the human can restate why the price is what it is. Transcript provenance is audited:
every estimate assumption traces to the brief or to a human turn, never to an agent turn; unprompted method
vocabulary from the human marks a leaked prior. Error codes are not G's measure: the human never sees them. That
design and those measures were chosen in the second opinion of 2026-12-14 (memory obs 1935).

**S15 — the release.** One release, version `0.4.0`: the gate-report shape of S5–S8 is incompatible with 0.3.x
gate reports (S8) and the manifest stands at `0.3.1` (`package.json:3`). The version lives where the suite already
pins it — `package.json` and `skill/SKILL.md` (`tests/skill.test.js:78-90`) and the three captures in
`docs/cli.md` (`tests/docs.test.js:208-218`) — and the release-guard requires tag and manifest to agree
(`docs/release.md:42-44`). `docs/releases/0.4.0.md` is written before the tag, linked from `docs/release.md:103-104`
(an unlinked page fails `tests/docs.test.js:138`), and judged by `J4`; it names every upgrade step this change
creates: the `schema`/`method_version` markers on gate reports and how a pre-release report is replaced (the
phase is reviewed again and a report recorded in the current shape), the retirement of `GATE_REPORT_STALE`,
`body_hash` on `accepted_risks` entries, and the body-bound `fixed in sha256:…` resolution, with a bare
`fixed in a later revision` decision now `GATE_REPORT_MALFORMED`. The tag is pushed
only after S1 holds; the
sequence is `.agents/skills/release/SKILL.md`: CI stages over OIDC, the owner approves with 2FA, the agent verifies
what users get and publishes the GitHub Release after the approval (`docs/release.md:3-6`, `docs/release.md:99`).

**S16 — out of scope.** B3 (one human sentence per error code), B4 (one output shape across commands), B7 (a
second harness) and B10 (the vocabulary glossary) are not tasks of this plan: the approved order named the five
steps of S2 and none of them. They remain rows of `odd/backlog.md`.

## Tasks

| Id | Spec | Route | What | Commit |
|---|---|---|---|---|
| T1 | S2 | inline | Open the issues this bundle works under, with what and why (`AGENTS.md` "Issue first, then wait"): the tracking issue(s); #106 is open unlabelled, #109 carries `status:approved`, the other defects and rows have no issue; wait for the maintainer's `status:approved` before any merge | — (issues #112–#115 opened; #106 labelled) |
| T2 | S3 | inline | The rate rule in the skill: `revision.md:175`, `03-estimate.md:84-91`, `schemas/estimation.md:40-49`, `templates/assumptions.md:21-24`, `reviewers/commercial.md:30`, and the fallback row at `docs/method.md:137` | 624c9b8 |
| T3 | S4 | funky-lakra, isolated `$TEMP` | Re-run the distributor scenario (`odd/scenarios/e-distributor.md`) offline under S3 only, on the candidate tarball built from the commit that carries `T2`, with a fresh practitioner and fresh review sessions; commit the transcript at `odd/transcripts/run-e-rerun.md` and record the outcome, with its S10 record, as the addendum in `docs/validation/run-e.md` | d199f58 |
| T4 | S5, S6, S7, S8 | inline, test-first | RED tests: an older reviewed hash passes `check`, does not block `approve`, and `approve` writes `approved_hash` of the standing body; an acceptance expires with its body and a re-acceptance carrying the standing `body_hash` supersedes a stale entry; an acceptance without a well-formed `body_hash` is `GATE_REPORT_MALFORMED`; a resolution bound to another body does not satisfy a high finding and one bound to the standing body does; a malformed resolution hash is `GATE_REPORT_MALFORMED`; a malformed heading message names the accepted grammar; a missing or wrong `schema`/`method_version` is refused with `SCHEMA_UNSUPPORTED` / `METHOD_VERSION_UNSUPPORTED`, on an artifact and on a gate report, and the message names file, found, supported and action for both codes | 3bf31cc |
| T5 | S5, S6, S7, S8 | inline, test-first | `src/lib/gate.js`, `src/lib/evaluate.js`, `src/lib/artifact.js`: markers and their messages, `body_hash` on acceptances, body-bound resolutions, the round-prefix heading message, remove `GATE_REPORT_STALE`; update the gate-report fixtures at `tests/gate.test.js:9-19`, `tests/check.test.js:135-146`, `tests/approve.test.js:137-138`, `tests/acceptance.test.js:154` and `tests/cli.test.js:221` | 3bf31cc |
| T6 | S5, S6, S7, S8 | inline | Skill surfaces: `SKILL.md:75`, `revision.md:66,78-81,86-90,95-108,113-141`, `schemas/artifacts.md:58-97`, `00-map.md:12`, `01-problem.md:10`, `02-design.md:9`, `03-estimate.md:10` | 3bf31cc |
| T7 | S5, S6, S7, S8 | inline | Present-state docs: `docs/artifacts.md:57-150` with the `## Format versions` policy, `docs/cli.md:68-117`, `docs/method.md:27-33,68-74`, the amendment of invariant 1 in `docs/philosophy.md:58-59` and the resolved open decision at `:92-93` with its reason, the cross-reference in `docs/release.md` | 3bf31cc |
| T8 | S9 | inline | The stopping rule in `skill/references/revision.md` `## Convergence` (`:144-150`), the companion sentences at `docs/method.md:125-128` and the BLOCK-only `## Convergence` at `docs/method.md:76-81`, with the C/D/E numbers | 8f63b7c, 49cd301 |
| T9 | S12 | inline | Backlog cleanup in `odd/backlog.md`: remove B5, B6, B9; correct B1 and record the cap answer; correct the opening line at `:8`; correct B3's example code at `:58` that S5 retires; point delivered rows at this document | 7131f0e |
| T10 | S11 | inline + `SINGLE` judge | Complete B2's record: the commits of `odd/tasks/b2-simulated-runs.md` and its `J2` round over the pages and the pull-request bodies, naming the missing transcripts | fb0925b |
| T11 | S13 | inline + blind judge | Author and freeze the briefs for F (`odd/scenarios/f-*.md`) and G (`odd/scenarios/g-*.md`); a blind judge reads each for the B2 S4 leaks; hashes recorded in the log before any run | ee6fa92 |
| T12 | S10, S13 | funky-lakra, isolated `$TEMP` | Run F — the large company — on the candidate tarball; commit its transcript at `odd/transcripts/run-f.md`; publish `docs/validation/run-f.md` with the S10 record, the named scorer of the B2 S5 outcome, and its row in `docs/validation/index.md` | 7951880 |
| T13 | S10, S13, S14 | funky-lakra, isolated `$TEMP` | Run G — the domain expert, per S14 — on the candidate tarball; commit its transcript at `odd/transcripts/run-g.md`; publish `docs/validation/run-g.md` with the S10 record, the named scorer, and its row in `docs/validation/index.md` | adeeef1 |
| T14 | S10, S11, S13 | inline | `docs/validation/index.md`: the cost table for C, D, E, the E re-run, F and G in the S10 fields, `not recorded` and `not measured` where a run left them so | 7caa354 |
| T15 | S15 | inline | Version `0.4.0` in `package.json`, `skill/SKILL.md` and the `docs/cli.md` captures; `docs/releases/0.4.0.md` with every upgrade step of S15, linked from `docs/release.md:103-104`; `J4` before the tag | 062852b, 55ed675, 34bc2ee |
| T16 | S15 | inline + owner 2FA | The release itself: push the tag after `T1`–`T15` are done and `J4` has passed; CI stages; the owner approves with 2FA; verify what users get; publish the GitHub Release after the approval | — |
| `J1` | S1-S16 | `PAIR`, two blind judges | Judgment: `before-code` on this plan before the first source write — rounds 1, 2 and 3 returned (`L3`, `L4`, `L6`), the third on the owner's authorization | 1d861dc (`L3`–`L6`) |
| `J2` | S1-S16 | `SINGLE` per PR (`PAIR` on #117) | Judgment: `open-change` on each pull request's claims before it opens | PR bodies #116–#128 (`L9`) |
| `J3` | S1-S16 | `SINGLE` | Judgment: closing audit when every `T*` row is done | 6bb39a0 (`L9`) |
| `J4` | S15 | `SINGLE` | Judgment: `open-change` on `docs/releases/0.4.0.md` before the tag | 55ed675, 34bc2ee (PR #128) |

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
closed (#80 closed 2026-12-14T08:00:31Z, #82 closed 2026-12-13T03:19:48Z). The five-step order recorded in S2 is the parent's proposal
that the owner adopted; it read: (1) decide #109 on the recommendation in the parent's report — option 1 of the
issue refined with option 3's transparency; (2) fix #106 and the tool defects in one block and decide the format,
B8/B11/B12 together because they share the gate-report schema; (3) write B14's spec and B1's stopping rule;
(4) clean `odd/backlog.md` and complete B2's record; (5) run F and G instrumented with B14 and publish the release
with the whole set. The decisions this log takes rather than asks:

- **#109** — option 1 of the issue, quoted: "**A rate is the vendor's, not the client's** — `hourly_rate` is a
  decision the practitioner records with its reason, and the "no rate research" rule becomes: with no market
  source, record the decision and its basis" — refined with option 3's transparency: "the estimate publishes
  the formula over the unknown rate, as run E did, and the proposal asks the client for the rate or for references
  he accepts before a number is named" — the part kept is the public rate and range `calc` prints once a rate
  exists (`skill/references/schemas/estimation.md:77-78`), not a formula over an unknown rate: option 1's decided
  rate replaces that state. No CLI change: the tool's `RATE_MISSING` is the rule that the human has not decided
  yet.
- **#106** — option 1 of the issue, quoted: "the report names the body it reviewed and `check` accepts it as long
  as the *approval* names the current body — two facts, two fields, no lie". It supersedes `S2` of
  `odd/tasks/gate-report-binding.md` and retires `GATE_REPORT_STALE`.
- **B11** — an acceptance names the body it was signed for (`body_hash`), and a resolution names the body its fix
  stands on, so moving the body expires both.
- **B12 and B8** — gate reports gain `schema` and `method_version`; the format policy is written once in
  `docs/artifacts.md`. The refusal was chosen over a legacy warning because a gate report records a review that
  happened on one body; reading it under another shape would be a claim nobody checked.
- **B1** — the cap is two rounds per phase, the third the human's decision: D (`1/2/2/2`) and E (`1/2`) both
  stopped inside two, and C's `16/9/5/4` is the pain the rule answers.
- **G** — the domain expert holds knowledge the agent lacks (the second opinion of 2026-12-14, memory obs 1935);
  the label used there is the parent's shorthand, not a repository artifact.
- **Scope** — B3, B4, B7 and B10 stay in the backlog (S16): the approved order named five steps and none of them.
- **Release** — `0.4.0`, one release for the whole set (S1, S15).
- **What the repository does not hold** — run D's and run E's transcripts and isolated directories are not in the
  repository and their temporary directories are gone (`$TEMP/b2-d`, `$TEMP/b2-e` do not exist on 2026-12-14);
  only their pages and the frozen briefs remain.

**L3** — `J1` round 1, `PAIR`, two blind judges (`jd-judge-a`, `mxnvehqd-2-7912`,
`opencode-go/deepseek-v4.1-flash`; `jd-judge-b`, `mxnvehqn-3-avsn`, `opencode-go/muse-spark-1.3-contributor`) on
freeze `d45b43e` / blob `e7314c0`, `before-code.md`, purpose `cover`, questions Q1–Q13 in the round's marker. Nine
rows from A and eighteen from B. Verified by the parent against the repository; what won and what changed in
this revision:

- **The header's "three tool defects run D reproduced" was false** (`JD-A-001`): `docs/validation/run-d.md:64-75`
  lists #106, the acceptance demand and the heading message; `assumptions.md` is `docs/validation/run-e.md:90-91`.
  The header and S7 now attribute each defect to the run that recorded it.
- **`T14` made S1's precondition unsatisfiable** (`JD-B-001`): the release row cannot be "done" before the tag.
  Split into `T15` (version and note) and `T16` (the release sequence); S1 now names `T1`–`T15` and `J4` before the
  tag.
- **S5 contradicted invariant 1 of `docs/philosophy.md:58-59`** (`JD-B-004`): now an amendment with its reason,
  written where the exception applies (`docs/philosophy.md:51-52`), carried by `T7`.
- **The plan had no issue step before merging** (`JD-B-009`): `T1` opens the issues and waits for
  `status:approved` (`AGENTS.md` "Issue first, then wait"); S2 names the rule.
- **The resolution path re-opened B11** (`JD-A-003`): a `fixed in a later revision` decision had no body binding,
  so a resolution signed for an older body kept satisfying newer ones. `S7(a)` now binds the decision to the body
  the fix stands on (`fixed in sha256:…`, valid only while it equals the standing hash). `JD-B-018` (#### notes
  inside a finding block, `skill/references/revision.md:120-121`) is fixed with it: the block ends at the next
  heading of level three or shallower.
- **The runs would not have exercised the changes** (`JD-A-005`): `S13` now runs F and G on the candidate tarball
  built from the commit that carries `T2`–`T11`, and records its commit and hash as the run identity.
- **The missing transcripts** (`JD-B-012`): `L2` records that D and E's transcripts and directories are gone; `T3`
  re-runs the distributor scenario from the frozen brief; `S11` limits B2's `J2` to what the repository holds and
  names the limit.
- **Documentation surfaces missing or mis-cited** (`JD-A-006`, `JD-A-007`, `JD-B-002`, `JD-B-003`, `JD-B-005`,
  `JD-B-011`, `JD-B-016`, `JD-B-017`): added `docs/method.md:137` to S3/T2, `docs/method.md:125-128` to S9/T8,
  corrected `T7` to `docs/method.md:27-33`, added `docs/releases/0.4.0.md`'s link from
  `docs/release.md:103-104` to S15/T15, added the `docs/cli.md` capture pin (`tests/docs.test.js:208-218`), fixed
  S15's attribution of the release sequence, fixed `run-d.md:21-22`, and cited B8 at `odd/backlog.md:91` and B12 at
  `:125`.
- **B14 and the cost table** (`JD-A-004`, `JD-B-013`): S10 gained "how many gate rounds… and how many
  corrections" (`odd/backlog.md:36-38`) and the `not recorded` / `not measured` distinction; T14 no longer
  demands a wall clock run C and E never recorded.
- **G's measures** (`JD-A-008`, `JD-B-014`): `S14` states the design without a label the repository cannot resolve
  and defines the `not_verified` reading operationally (imprecise when an artifact already states it, precise when
  no artifact can); the second opinion is named.
- **The record's voice** (`JD-A-002`, `JD-B-006`, `JD-B-007`, `JD-A-009`): S9 no longer says the backlog already
  recorded "neither yields" — this plan takes that answer to `odd/backlog.md:19-21` and `T9` writes it into the
  row; L2 now carries the order's content and quotes #109 and #106's options in the issue's own numbering;
  `JD-A-009`'s lettered options are gone.
- **S8's message promise** (`JD-B-015`): S8 now says `src/lib/artifact.js:36-37`'s two messages change to name
  file, found, supported and action, and `T4` pins them.
- **`JD-B-008` partly refuted by the API**: #80 (closed 2026-12-14T08:00:31Z) and #82 (closed 2026-12-13T03:19:48Z)
  are closed; the repository's older records that still say otherwise (`odd/backlog.md:79`) are stale, and S12/T9
  remove them.
- **`JD-B-010` won**: `T12`/`T13` now link each run page from `docs/validation/index.md` in the same task
  (`tests/docs.test.js:137-138` fails otherwise).
- Round 2 attacks this revision and the rows deferred here only. The cap of this family is two rounds; a third
  is the owner's decision. The working record of round 1 is `.judge/round-1-release-bundle/`.

**L4** — `J1` round 2, `PAIR`, same two judges (`jd-judge-a`, `mxnvxxgx-4-xhg2`, `opencode-go/deepseek-v4.1-flash`;
`jd-judge-b`, `mxnvxxh2-5-bu1t`, `opencode-go/muse-spark-1.3-contributor`) on freeze `4c55074` / blob `7f003c8`,
`before-code.md`, purpose `cover`, Q1–Q12 in the round's marker. Five rows from A and thirteen from B; checked
against the repository, all accepted and corrected here:

- **The re-run's instrument and position** (`JD-A2-001`, `JD-B-004`): `S4`/`T3` claimed to re-run the distributor
  "under S3 and S9" before `T8` wrote S9 into any surface a practitioner reads, and named no package. `S4` now
  runs under S3 only, on the candidate tarball built from the commit that carries `T2`; S9 is exercised by F and
  G (`S13`) after `T8`.
- **A second copy of the old rule** (`JD-A2-002`, `JD-B-005`): `docs/method.md:76-81` still states the BLOCK-only
  `## Convergence`; `S9` and `T8` now name it beside `docs/method.md:125-128`.
- **Unlisted examples of the old shapes** (`JD-A2-003`, `JD-B-008`, `JD-B-009`, `JD-B-010`):
  `skill/references/revision.md:95-108` (the gate-report example without markers) and `:128-137` (the
  `accepted_risks` entry without `body_hash`), `docs/artifacts.md:138-149` (heading grammar and acceptance rule),
  and `skill/references/schemas/artifacts.md:84-97`; `T6` and `T7` now carry `S5`–`S8` in their Spec column and the
  widened ranges.
- **The marker refusal pinned on both sides** (`JD-A2-004`, `JD-B-001`, `JD-B-006`): `T4` now names tests for a
  missing **and** a wrong value, both codes, on an artifact and on a gate report, asserting the four-part message.
- **A malformed resolution hash** (`JD-A2-005`): `S7(a)` now says a `fixed in <value>` whose value is not
  `sha256:<64 lowercase hex>` is `GATE_REPORT_MALFORMED`, the treatment S6 gives a malformed `body_hash`.
- **The backlog's opening line** (`JD-B-002`): `odd/backlog.md:8` still waits behind #82; `S12`/`T9` now name it.
- **Two dates for one API fact** (`JD-B-003`): `L2` now states `#80 closed 2026-12-14T08:00:31Z` and `#82 closed
  2026-12-13T03:19:48Z`.
- **G's `not_verified` measure** (`JD-B-007`): `S14` now counts an entry as a defect when it names a fact the
  artifacts already record, and reports the count beside the list — decidable from the artifacts.
- **The release note's scope** (`JD-B-011`): `S15` now requires `docs/releases/0.4.0.md` to name every upgrade step:
  the markers, the retirement of `GATE_REPORT_STALE`, `body_hash` on acceptances, the body-bound resolution.
- **Run identity disagreement** (`JD-B-012`): `S10`'s run identity now includes the candidate commit and tarball
  hash, as `S13` promised.
- **A money citation** (`JD-B-013`): `S10` now cites `docs/validation/run-d.md:26-28,88`.

The two judged rounds this family allows are spent (`funky-judge-protocol` rule 6). This revision is not judged:
a third round is the owner's decision; without one, the rows a third round would raise become owner-held rows,
never a silent pass. The parent re-ran the citation scan on this revision: every explicit `path:line` sits inside
its file and every shorthand resolves to its section's directory. The working record of round 2 is
`.judge/round-2-release-bundle/`.

**L5** — the owner, on 2026-12-14, authorized a third judged round on this plan (answer
«Tercera ronda PAIR sobre la revisión 3»), exceeding this family's two-round figure; the judging instrument is
unchanged — the same two agents and models. Round 3 attacks the corrections of `L4` and their own corrections
only. This entry makes revision 4, which round 3 reads.

**L6** — `J1` round 3, `PAIR`, same two judges (`jd-judge-a`, `mxnwiwve-6-zpdg`; `jd-judge-b`, `mxnwulf4-7-v6h3`),
same models, on freeze `44f39f3` / blob `9590f81`, `before-code.md`, purpose `cover`, Q1–Q8 in the round's marker,
authorized by the owner to exceed the two-round cap. Eight rows from A and thirteen from B; checked against the
repository, all accepted and corrected here:

- **`T3` still carried the refuted claim** (`JD-A3-001`, `JD-B-101`): `S4` had said "under S3 only" while `T3`
  still said "under S3 and S9" and named no package. `T3` now says S3 only, on the candidate tarball built from
  the commit that carries `T2`, and commits the transcript.
- **Unlisted old-rule surfaces** (`JD-A3-002`, `JD-A3-003`, `JD-A3-004`, `JD-B-103`, `JD-B-104`, `JD-B-105`, `JD-B-110`):
  the verdict table at `skill/references/revision.md:88`, the acceptance rule at `:139-141`, the verdict table at
  `docs/method.md:70` and the open decision at `docs/philosophy.md:92-93`. `T6` now covers `revision.md:86-90` and
  `113-141`, `T7` covers `docs/method.md:68-74` and `docs/philosophy.md:92-93`.
- **`T4`'s RED list missed three promises** (`JD-A3-005`, `JD-A3-006`, `JD-B-106`, `JD-B-107`): `approve` writing
  the standing body's `approved_hash`; a malformed acceptance `body_hash` as `GATE_REPORT_MALFORMED`; a
  re-acceptance superseding a stale entry. All three named in `T4` now.
- **Transcripts and scorer for F and G** (`JD-A3-007`): `S13` now commits `odd/transcripts/run-f.md` and
  `run-g.md` before the page and names the reader who scores the B2 S5 outcome; `T12`/`T13` carry it.
- **The re-run's cost record** (`JD-A3-008`): `S4` and `T3` record the S10 fields for the re-run and `T14` adds its
  row; the E re-run's transcript is committed at `odd/transcripts/run-e-rerun.md`.
- **The heading grammar's tail** (`JD-B-102`): `S7(b)` now names the grammar `src/lib/gate.js:13` accepts,
  including the optional round prefix and the optional title.
- **G's `not_verified` count** (`JD-B-108`): `S14` names every list counted (the four gate-report lists and the
  `run-g.md` section) and reports the count per list.
- **The release note's remaining steps** (`JD-B-109`): `S15` adds how a pre-release report is replaced and that a
  bare `fixed in a later revision` decision is now `GATE_REPORT_MALFORMED`.
- **Fixtures without markers** (`JD-B-111`): `T5` now names the gate-report fixtures that must gain
  `schema`/`method_version` (`tests/gate.test.js:9-19`, `tests/check.test.js:135-146`,
  `tests/approve.test.js:137-138`, `tests/acceptance.test.js:154`, `tests/cli.test.js:221`).
- **B3's retired example** (`JD-B-112`): `T9` corrects `odd/backlog.md:58`.
- **#109 option 3's unknown-rate formula** (`JD-B-113`): `S3` and `L2` no longer imply `calc` prints a table while
  the rate is `unknown`; `src/commands/calc.js:55-57` reports `RATE_MISSING` without a table, and option 1's
  decided rate is what replaces that state.

Round 3 was the third judged round on this artifact, the figure exceeded by the owner's authorization (`L5`); the
instrument did not change. This revision (revision 5) is not judged. The parent re-ran the citation scan on it:
every explicit `path:line` sits inside its file and every shorthand resolves to its section's directory. Since no
later round is pending, the working records of all three rounds are deleted as the protocol requires, their
content recorded here and in `L3`, `L4`.

**L7** — the owner, on 2026-12-14, recorded what the benchmark runs are for, verbatim in `odd/backlog.md` `B14`:
they exist as evidence of the problem the backlog was opened on — a simple project took too long from constant
verifier loops, each loop burning tokens that are the user's money (subscriptions or API keys) — and must show
that time and token cost follow the project's complexity, adaptively, and that every round was necessary.
Consequence for `T11`–`T14`: the briefs and pages of F and G and the `T14` table measure wall clock, tokens and
money by phase and by review round against the project's complexity, and the findings per round under the `B1`
stopping rule show whether each round was necessary; `T14` must name the gap that no small project has been run
under the `B1` cap (run C predates it). No task is added or dropped; `S16` stands.

**L8** — the F and G briefs frozen before their runs (`T11`). A blind leak judge (`jd-judge-b`, `mxpbjp83-p-i39x`
round 1, `mxpbkyey-q-y1r8` round 2) read both briefs for the B2 S4 leaks: round 1 returned three rows (one WARNING:
G's "what I can tell you" paragraph enumerated discovery dimensions in the author's voice; two SUGGESTIONs: F's
closing sentence pre-announced the quotation boundary and the label "Size of the thing" framed project size); all
rewritten before any run; round 2 clean. Frozen hashes, recorded before any run reads them:
`odd/scenarios/f-company.md` `sha256:c465e5fde18f42bcab5047bcd2a2a72cf5de6068556a4cdd5bd0b53de2a51f50`,
`odd/scenarios/g-law-office.md` `sha256:2821f29f11adf850466fd921b72eefd3b56d831c7b31cd832db0204f2eee2357`.

**L9** — `J3`, the `SINGLE` closing audit (`jd-judge-a`, task `mxpvfdo9-2f-h1rb`; artifact frozen at
`88ab2a30`), returned four rows and all four are corrected. The checkpoint rows `J1`, `J2` and `J4` showed
`—` in the Commit cell although they ran: `J1` now names `1d861dc` and `L3`–`L6`, `J2` the pull-request
bodies #116–#128, and `J4` `55ed675` and `34bc2ee` with the body of #128; `J3` names this audit's correction commit. `T10`,
`T11` and `T15` showed `—` although their work is committed: `fb0925b`, `ee6fa92`, and `062852b`,
`55ed675`, `34bc2ee`. `J2`'s Route cell said `PAIR` while the per-pull-request rounds ran `SINGLE`
(`jd-judge-a`), the protocol's route for a one-work-unit change, with `PAIR` only on #117; the cell now states the
route taken. The GitHub Release body listed PRs #116–#131 as built into the release: tag `v0.4.0` is commit
`1b8f055`, the merge of #128, so the body now names #116–#128 in the release and #129–#132 as post-tag
documentation. No spec or task changes its outcome.
