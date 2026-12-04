# approve writes the gate: the approval ritual becomes a command

Feature document for issue #71 (`feat: approve writes the gate, so approval stops being a hand-copied
hash`). The CLI implements the read half of the gate rule and almost none of the write half. Nothing in
`src/` sets `status: stale`, so `STALE_ARTIFACT` (`src/lib/evaluate.js:46-48`) has no producer; the one
existing producer of `APPROVED_CONTENT_CHANGED` is `calc --write` (`src/commands/calc.js:71-74`), which
rewrites the estimate body, prints a warning and leaves `status: approved` in place — and no command can
repair either state. Approval itself is a `sha256:` digest transcribed by hand. This plan was judged `J1`
over three revisions before the first source write; the adjudications are in `## Log` at `L4` and `L7`.

Method source: the RFC's own decision (`rfcs/funky-forge-skill-pack-rfc.md:1259`, Q2: `check` stays
read-only, "a separate `funky-forge stale` command may be added later") and the rule the docs already state
(`docs/cli.md:68-69`, `skill/SKILL.md:76-80`, `skill/references/00-map.md:54-56`). No rule is invented here:
every clause quotes one of those sources or the issue body, and where a decision has no source it says so
and becomes a test.

## Specs

- **S1 — `approve` writes the approved state, and only as a verdict.** `funky-forge approve <phase>` runs the
  shared evaluation and refuses with exit `1` on any error **except the two states the command exists to
  clear**: `APPROVED_CONTENT_CHANGED` and `STALE_ARTIFACT`. Everything else blocks — a missing artifact
  (`:29-32`), invalid frontmatter (`:34-40`), a malformed gate report (`GATE_REPORT_MALFORMED`,
  `src/lib/gate.js:62-94`), a surviving placeholder (`:50-52`), a required section absent or a cross-check
  failure (`:54-57`), a dependency that is absent or not approved (`:137-150`). On success it writes
  `status: approved`, `approved_by`, `approved_at` and `approved_hash`. Approval stops being a transcription
  and becomes the same verdict `check` reaches. (Issue #71 body; `src/lib/evaluate.js`.)
- **S2 — Two codes are new; the rest are the evaluation's.** New: `APPROVAL_GATE_FAILED`, carrying the codes
  the evaluation reported, and `ALREADY_APPROVED`, when the stored `approved_hash` already equals the live
  body hash. `DEPENDENCY_NOT_APPROVED` already exists in the evaluation (`src/lib/evaluate.js:138,149`) and
  `approve` reports it unchanged, message included: `does not exist` and `is "draft"; approve it first` are
  different facts on the same code. `STATUS_NOT_APPROVABLE` is the third new code and names `rejected`. Each
  is reachable by a code path a test can drive, which is the defect today. (Issue #71 body; `JD-A-002`.)
- **S3 — Every input state branches explicitly.** Of the five states in `src/lib/artifact.js:8`: `draft`,
  `in_review` and `stale` are approvable; `stale` is approvable because it kept its content and lost only its
  approval (`skill/references/00-map.md:54-56`); `approved` with an unchanged hash refuses as
  `ALREADY_APPROVED`; `approved` with a **changed** hash is approvable — re-approving is the cure for
  `APPROVED_CONTENT_CHANGED`, which is why S1 excludes it from the blocking set; `rejected` refuses as
  `STATUS_NOT_APPROVABLE`. `--force` re-dates the `ALREADY_APPROVED` case only: it never bypasses the
  evaluation, never approves a `rejected` artifact and never writes an artifact that would fail. (Issue #71
  body; `JD-B` round 2 on the changed-hash state.)
- **S4 — The write touches the approval keys and nothing the hash sees.** Only the four keys change. A draft
  that declares none of `approved_by`, `approved_at`, `approved_hash` gets them inserted immediately after
  `status:`, in that order; keys already present keep their position and their neighbours. `approved_hash` is
  computed over the **normalized** body via `normalizeBody` (`src/lib/frontmatter.js:131`), which strips
  CRLF, trailing whitespace and outer blank lines — verified, not assumed: a CRLF copy of a body and its LF
  original produce the same `bodyHash`, because `splitFrontmatter` slices the normalized text
  (`src/lib/frontmatter.js:61`) rather than the raw one. Two limits are stated here so no test claims
  otherwise: a body edited only in trailing whitespace is invisible to the hash, and a Markdown hard break
  (two trailing spaces) is content the hash cannot see. The written file is re-read and `bodyHash` re-verified
  against the value just written; a mismatch fails the command instead of reporting success. (Justification:
  `src/lib/artifact.js:70`.)
- **S5 — `stale` revokes and propagates, and validates everything before it writes anything.**
  `funky-forge stale <phase>` sets the phase to `status: draft` and removes `approved_by`, `approved_at` and
  `approved_hash`, then marks every **approved** dependent `stale` — transitively over the inverted
  `DEPENDENCIES` map (`src/lib/artifact.js:14-19`). A dependent that was never approved holds no approval to
  lose, so it is left byte-identical and reported as unchanged: marking a `draft` dependent `stale` would
  make `check` refuse `STALE_ARTIFACT` for a state that artifact never entered. A dependent that does not
  exist is skipped and reported as skipped: there is nothing to mark, and it is not an error. A dependent
  already `stale` is left untouched and is not counted as changed. Every target that will be written is read
  and parsed **before** the first write, so a malformed dependent aborts with nothing changed; each written
  path is reported, and gate reports are never touched. The recovery for a mistaken run is the repository's
  own history, named here instead of an invented rollback. This is the command
  `skill/references/00-map.md:54-56` tells an agent to perform by editing YAML. (Issue #71 body; `JD-A-007`,
  `JD-A-008`, `JD-B` round 2; corrected at `L8`.)
- **S6 — One rule set, two readers, and the strictness stays in `check`.** The evaluation `check` performs
  moves into `evaluateArtifact({cwd, phase})` returning `{hash, errors, warnings}`; `check` keeps its
  rendering, its `--strict` promotion (`src/commands/check.js:34-36`) and its exit decision, because
  strictness is a presentation choice and `approve` must never treat a warning as blocking. `approve` calls
  the same evaluation, so the two commands cannot drift. That `check` gains no write path (RFC Q2) is a
  structural fact and not an observed one: `src/commands/check.js` imports no `node:fs` at all, so no write is
  reachable from it whatever the input. Its observable behavior is unchanged — same codes, same messages,
  same exit codes, same JSON — which a fixture matrix run against the parent commit corroborates and no
  more: an identical `stdout`, `stderr` and exit code can never show the absence of a write. (Adjudicated
  from `JD-A-004` and `JD-B-006` of round 1, `JD-A-005`/`JD-B` on `--strict` of round 2, with the write-path
  proof corrected at `JD-A-009`.)
- **S7 — The output contract is what the sources state, and no more.** `--json` prints one object with the
  notices on stderr, following the contract `install` states at `docs/cli.md:38`; the object shapes of
  `approve` and `stale` are this feature's decision, each pinned by a test rather than generalized from
  another command — `calc`'s error shape (`src/commands/calc.js:126-130`) covers only the failing side.
  `--dry-run` prints the frontmatter it would write, including the `approved_at` date, and writes nothing.
  Exit `0` on a write, `1` on a refusal. (Issue #71 body; `JD-B` round 2 on the calc analogy.)
- **S8 — `approved_at` is the UTC date, and that is this feature's decision with a falsifiable test.** No
  source here states a timezone — `src/lib/artifact.js:12` constrains the shape only. The command takes an
  injectable clock, and the test that pins UTC does so at an instant where a local-date implementation
  differs: `2026-03-01T23:30:00Z` with `TZ=Pacific/Kiritimati` (UTC+14) must still write `2026-03-01`. Without
  a pinned instant and a pinned `TZ` the test would pass either way. (Adjudicated from `JD-A-009`, `JD-B-004`
  of round 1 and `JD-A-009` of round 2.)
- **S9 — The change ships with everything that describes it, and moves nothing else.** `docs/cli.md` gains the
  two command sections and the new codes; `docs/artifacts.md` and `docs/architecture.md` follow;
  `skill/SKILL.md:76-80` and `skill/references/00-map.md:54-56` replace the manual ritual with the command;
  `README.md` lists them. `init`, `install` and `calc` are untouched by this change, and the falsifier is a
  **fixture matrix**, not one artifact: all eleven branches of `check` (no phase, unknown phase, missing
  artifact, invalid frontmatter, stale, placeholder, missing gate report, malformed gate report, failing
  cross-check, `--strict` over warnings, clean pass) replayed against the parent commit, comparing `stdout`,
  `stderr` and exit code. (Adjudicated from `JD-A-010`, `JD-B-007`, `JD-B-009` of round 1 and `JD-A-010`,
  `JD-B` of round 2; the count corrected at `JD-A-003`.)
- **S10 — Issue first, and the label is not mine.** Issue #71 exists with `type:feature`; `status:approved` is
  a maintainer judgement no script enforces (`CONTRIBUTING.md:23-24`). Work may be built before the label and
  may not be merged without it.

## Tasks

| ID | Spec | Route | Commit |
|---|---|---|---|
| T1 | S6 | `src/lib/evaluate.js` + `src/commands/check.js`: move the rules behind `evaluateArtifact({cwd, phase})`; `check` keeps rendering, `--strict` and the exit decision. Fixture matrix against the parent commit before and after | `5a17888` |
| T2 | S4 | `src/lib/frontmatter.js`: a surgical writer for the four keys plus their reader, with the insertion point fixed. No serializer exists (`src/lib/yaml.js` exports `parseYaml` and `YamlError`), so the raw block is edited in place. Bind the normalized text to one name while there: `:61` slices `normalized`, bound at `:54`; before this change the slice re-derived `source.replace(/\r\n/g,'\n')` and read as if it sliced the raw source (`JD-B` refuted) | `3f49082` |
| T3 | S1, S2, S3, S7, S8 | `src/commands/approve.js`: evaluation precondition minus the two clearing states, the three new codes, the five-state branch, the write, the re-verification, `--dry-run`, `--json`, injectable clock | `3f49082` |
| T4 | S5, S7 | `src/commands/stale.js`: validate existing targets, then revoke and propagate; skip absent, leave never-approved and already-stale alone; same output contract | `3f49082` |
| T5 | S7 | `src/cli.js`: dispatch rows, flag specs and help text for both commands. The shared `--force` summary (`src/cli.js:64`) is **not** edited — `install --help` would change with it (`JD-A-010` round 1) | `3f49082` |
| T6 | S9 | `docs/cli.md`, `docs/artifacts.md`, `docs/architecture.md`, `docs/method.md`, `docs/testing.md`, `skill/SKILL.md`, `skill/references/00-map.md`, `README.md`, in the same commit as the behaviour they describe | `3f49082` |
| T7 | S1-S9 | `tests/approve.test.js`, `tests/stale.test.js`, and the two that turned the prose into a gate: `tests/cli.test.js` and `tests/docs.test.js`. The S9 fixture matrix was a scratch script outside the repository: it was never committed, nothing in the tree replays it, and a reader can re-run the shipped tests but not the differential | `3f49082` |
| J1 | S1-S10 | Blind `PAIR`. Round 1 refuted v1 (`L4`), round 2 refuted v2 and one premise of mine (`L6`). The round cap is spent; v3 stands on the parent's own reads | done, cap spent |
| J2 | S1-S9 | Blind `PAIR` over the change. Round 1 refuted the prose that teaches the rule; round 2 refuted the corrections' own citations and two more surfaces | done, 2 rounds + 1 faulted launch |
| J3 | S1-S9 | `SINGLE` closing audit, once every `T*` row is `done` | **not run — environment fault, see `L11`** |

## Deferred, with an owner

- **`calc --write` leaves a lying approval.** It rewrites the body of an approved estimate, prints
  `APPROVED_CONTENT_CHANGED` and leaves `status: approved` (`src/commands/calc.js:71-74`). This feature makes
  the state repairable (`stale`, then `approve`) but does not change `calc`, because that is a behaviour
  change to a command this issue does not own: #73.
- **`init --help` misdescribes `--force`.** One shared summary at `src/cli.js:64`, already recorded at
  `odd/tasks/method-pack-version.md:106-110`. Not touched here for the same reason: #74.

## Log

- **L1** — User verbatim: "Investiga el repo, y dime si tienes alguna idea para una nueva feature, ya que
  tenemos cambios desde el último tag pero no son suficientes como para una release. Por eso quiero ver si
  hay algun area de mejora para aprovechar y fixearlo. Delega exploraciones profundas". Then: "Apoyate de
  funky judge para planes y afirmaciones, ademas de marcar en odd las fases J(n). NO OLVIDEMOS de
  actualizar docs, empecemos". Direction chosen by the user from four: **A, `approve` + `stale`**.
- **L2** — Measured, not recalled. `node --test` → 292 tests, 292 pass, 0 fail, 0 skipped, 834 ms.
  `node scripts/pack-guard.js` → "39 packed files against 6 entries of the files contract", exit 0. Those 39
  **packed files** are the count before this change, against the same 6 entries; after it the same command
  prints **42 packed files** against those 6 entries, because the three new `src/` modules ship. Commits
  since the last tag: `git rev-list --count v0.2.0..1331189^` → **73**; the same range including this
  record's own commit is **74** (`..1331189`), and both are stated because the commit decides which is true.
  `git diff --stat v0.2.0..1331189^ -- src/ skill/` prints nothing; the same range over the whole repository
  is 21 files, 3,942 insertions, 90 deletions.
- **L3** — Issue #71 opened (`type:feature`, feature-request form, duplicate search empty), read back
  confirmed from the target host: `#71`, body 4,780 bytes.
- **L4** — **J1 round 1, blind `PAIR`, adjudicated.** Artifact `1331189`, blob `5cfb6bc5…a84ca10`, 83 lines.
  Judges `jd-judge-a` (`deepseek-v4.1-flash`) and `jd-judge-b` (`muse-spark-1.3-contributor`), the same
  eleven questions, neither seeing the other; every `Qk` accounted for, `+VERIFY` met. **Settled, CRITICAL,
  both independently:** `approve` could not report "the codes `check` would have reported", because
  `src/commands/check.js:21` exports only the side-effecting `check()` and the error array dies in `finish`
  (`:174-181`). S6 was added and T1 became the extraction. **Accepted:** the commit count (`74`, not `73`, at
  the frozen commit); the sweep that could not show absence; the misattributed `docs/cli.md:37` (the sentence
  is `:36`, and it is `install`-scoped); `normalizeBody` at `65-77`, not `70-82`; `yaml.js` also exporting
  `YamlError`; the 71-character digest; the refusal set that closed at four and reopened; the five unaddressed
  states; the unmeasured UTC premise; the shared `--force` summary; the unrecoverable `stale`; the
  whitespace-blind hash. **Partially refuted:** the byte-identity claim stands, but the inference that CRLF
  would change the body hash is false — `normalizeBody` strips CRLF before hashing.
- **L5** — v2 written from that adjudication (162 lines). The load-bearing change was architectural: v1 could
  not demonstrate its own central task.
- **L6** — **J1 round 2, blind `PAIR`, adjudicated.** Artifact `b8a82fd`, blob `e638f465…ca10`, 162 lines,
  same two judges, questions confined to the corrections and the deferred rows; every `Qk` accounted for.
  **Settled, CRITICAL, both or one verified by me:** (a) the blocking set made `approve` unable to clear the
  two states it exists for, since the evaluation errors on `stale` and on a changed hash — S1 now excludes
  exactly those two; (b) `DEPENDENCY_NOT_APPROVED` is not new (`src/commands/check.js:153,164`), so S2 now
  names two new codes plus `STATUS_NOT_APPROVABLE`; (c) the `approved`-with-changed-hash state had no branch,
  and re-approving is its cure; (d) `--strict` had no home — it stays in `check`; (e) **my own premise was
  false**: `APPROVED_CONTENT_CHANGED` does have a producer, `calc --write`, verified at
  `src/commands/calc.js:71-74`, so the header, the narrowing and the deferred row below exist because of it;
  (f) the sweep in L2 returned nine lines, not the three named, and `\.status\s*=` also matches `===`, so it
  cannot separate a write from a read by form — replaced by the structural fact that the only three
  `writeFileSync` sites are `init`, `install` and `calc --write`; (g) the UTC test was not falsifiable without
  a pinned instant and `TZ`; (h) one-fixture differentials cannot exercise the refusal branches; (i) a
  dependency that is absent and one that is not approved share a code but not a message.
  **Refuted by a fact I ran:** `JD-B`'s last row claimed `splitFrontmatter` slices the raw CRLF source and
  shifts the body by one byte per line. `src/lib/frontmatter.js:55` slices
  `source.replace(/\r\n/g, '\n')`, and reading a CRLF body and its LF twin returns identical bodies and
  identical hashes. The finding loses; the wording that made it plausible — re-deriving the normal form at the
  slice instead of naming it — survives as a T2 note.
- **L7** — v3 written from L6. The round cap of this family is spent (two judged rounds per artifact), so v3
  is **unjudged by design**: it stands on the parent's own reads, which are recorded above with the commands
  and outputs that produced them. The next judgment on this work is `J2`, over the change rather than the
  plan.
- **L8** — Correction found while implementing T4, and it changes S5. S5 said `stale` marks every *existing*
  dependent, and taken literally that includes a `draft` dependent that never held an approval. `init` creates
  all four artifacts as `draft`, so `stale problem` would have marked `design`, `estimate` and `proposal`
  `stale` before anyone approved anything, and `check design` would then refuse `STALE_ARTIFACT` for a state
  that artifact never entered. The method's own wording is narrower than the spec was:
  `skill/references/00-map.md:51` defines `stale` as "An approved dependency changed". S5 now marks only
  **approved** dependents, leaves a never-approved dependent byte-identical, and reports it as unchanged with
  the status it kept. Pinned test-first: the new case was RED against the literal implementation (`wrote:
  .funky-forge/design.md (stale)`) and GREEN after the correction; the suite is 332 tests, 332 pass, 0 fail,
  0 skipped.
- **L9** — **J2 round 1, blind `PAIR` over the change, adjudicated.** Artifact: the three commit messages and
  the prose the change introduces, frozen at `9e96f93`, tree
  `8fbec1888b35cd1c9dc23a14c84025d6f1687a14` (`git rev-parse 9e96f93^{tree}`). Judges `jd-judge-a` and
  `jd-judge-b`, the same eleven questions. **One faulted launch is recorded, not hidden:** the first attempt at
  judge A stopped at protocol rule 1 because the handoff carried a tree digest the parent had invented instead
  of measured; a faulted launch spends no round (rule 11) and the round was re-dispatched against the measured
  digest. Every `Qk` was then accounted for.
  - **Settled, CRITICAL, both judges independently — `JD-A-001` + `JD-B-001`.** Seven surfaces still stated the
    pre-`L8` rule: "every existing dependent is marked `stale`". The code and the pinned test say otherwise, so
    the shipped pages would have taught an agent a rule the command does not implement. Corrected in
    `docs/cli.md` (section and both table rows), `docs/artifacts.md`, `docs/architecture.md`,
    `docs/method.md`, `docs/testing.md`, `skill/SKILL.md`, `skill/references/00-map.md` and
    `skill/references/schemas/artifacts.md`. This is the finding that justified the round: the plan's own
    correction had not reached the prose that teaches it.
  - **`JD-A-002`, accepted, CRITICAL.** The `README.md` quick start ran `approve` and then `stale` in the same
    copyable block, revoking the approval it had just written. `stale` left the happy path and now carries its
    condition.
  - **`JD-A-003` + `JD-B-004`, accepted, CRITICAL.** `T7` claimed the S9 fixture matrix shipped, and it did not:
    it was a scratch script outside the repository, never committed, and nothing in the tree replays it. `T7`
    now says exactly that and says what a reader can re-run. `S9` also enumerated nine branches where the run
    had eleven; it now lists eleven, adding `no phase` and `unknown phase`. The arithmetic `11 × 2 = 22` had
    hidden the mismatch.
  - **`JD-A-004` + `JD-B-002`, accepted.** The record's citations pointed at code the refactor moved, several
    of them past the end of a now-65-line `check.js`. Every citation was re-verified against `9e96f93`.
  - **`JD-A-005`, accepted.** The page denied that anything under `src/` reads a wall clock while naming
    `src/commands/approve.js`, whose default is `() => new Date()`. Reworded to what is true: the shipped path
    reads a real clock, every test replaces it, and no test depends on the current time.
  - **`JD-A-006` + `JD-B-006`, accepted.** `L6`'s "the only three `writeFileSync` sites" is false as published:
    there are five files, and this change added two of them. `L6` stays as the historical measurement it is —
    this log is append-only — and the count is corrected here: `init`, `install`, `calc --write`, `approve`,
    `stale`.
  - **`JD-A-007`, accepted.** `docs/architecture.md` counted "four writers" and omitted `init`, which
    `docs/cli.md` names as one. It now says five and names all five.
  - **`JD-A-008` + `JD-B-003`, accepted.** Two moved files had no row: `tests/cli.test.js` and
    `tests/docs.test.js`. Named in `T7`.
  - **`JD-A-009`, accepted, and it was my reasoning that was weak.** "`check` gains no write path" was offered
    as proven by an identical `stdout`/`stderr`/exit, an observation that cannot show the absence of a write.
    The fact that actually holds replaced it: `src/commands/check.js` imports no `node:fs` at all. The
    differential stays as the weaker, separate claim it is.
  - **`JD-A-010`, accepted.** Gate sentences with no command behind them: the measured numbers now name the
    command that produced them.
  - **`JD-B-005`, accepted.** 39 packed files against 6 entries was the count before this change and 42 is the
    count after, because the three new `src/` modules ship. `L2` states both, with the fact that separates
    them.
  - **`JD-B-007`, accepted as a suggestion.** The quoted output in prose must be copied from a run rather than
    reconstructed; the pages' examples were checked against what the commands print.
  - After the corrections: `node --test` 332 tests, 332 pass, 0 fail, 0 skipped; `npm run pack:check` → 42
    packed files against 6 entries, exit 0. The corrections re-entered the second and last round the cap
    allows for this artifact, which attacks them and nothing else.

- **L10** — **J2 round 2, blind `PAIR` over the corrections, adjudicated.** Artifact `dcac3c0`, tree
  `d2b64d38…c8aae`. The round attacked the corrections and nothing else, and it paid twice over: the
  corrections were new text, and new text is where the new false claims were.
  - **`JD-A-001`, accepted, CRITICAL — the surface I missed.** `src/cli.js:48` printed "revoke an approval
    and mark every existing dependent stale" in `stale --help`. The commit that claimed the rule was taught
    "everywhere it is stated" had left the one surface a user reads without opening a file. Corrected, and
    `funky-forge stale --help` now prints the approved-only rule.
  - **`JD-A-002`, accepted, CRITICAL — and it was my own sentence.** `docs/method.md` step 10 made `approve`
    the subject of propagation: "and marks the **approved** dependents `stale`". `approve` contains no
    dependent logic at all (`grep dependen src/commands/approve.js` → 0 hits); only `stale` propagates. The
    corrected sentence refuted its own neighbour and a reader following step 10 would have believed an
    approval propagates when it does not.
  - **`JD-A-003`, accepted.** `skill/references/schemas/artifacts.md:36` was corrected in its dependent clause
    but kept "editing an artifact clears its own approval back to `draft`", which no command does. Rewritten:
    editing leaves the hash mismatched, `check` reports `APPROVED_CONTENT_CHANGED`, and `stale` is the
    command that revokes.
  - **`JD-A-004` + `JD-A-005` + `JD-B-001` + `JD-B-002`, accepted, and this refutes a sentence of `L9`.**
    `L9` said every citation had been re-verified against `9e96f93` — it had, and then the correction itself
    shifted `docs/cli.md` by two lines, so `:36` became `:38` and `:66-67` became `:68-69`. A citation
    verified against one commit and published beside another is a hypothesis again. Both now point at the
    sentence that holds at `dcac3c0`.
  - **`JD-A-006`, accepted.** The README condition said `stale` comes "first" while sitting after
    `calc --write`, itself a write that leaves an approved estimate lying, and `<phase>` was unsubstituted.
    Reworded so the line is runnable and its position no longer claims an order it cannot keep.
  - **`JD-A-007`, accepted.** `1863 insertions, 200 deletions` described the tree before the corrections; the
    delivered range is `1953` and `223`. A number with the wrong noun is one claim failing in two halves.
  - **`JD-A-008`, accepted.** This record descends from an RFC that still says every dependent is marked
    `stale` (lines 422, 553, 1075), and a settled record is corrected by a dated `## Errata`, never
    rewritten. The Errata entry is dated `2026-11-26` and names the three lines and the refinement.
  - **`JD-A-009`, accepted.** The `JD-A-001` bullet said "seven surfaces" and listed eight; `docs/testing.md`
    belongs to `JD-A-005`. Corrected.
  - **`JD-A-010`, accepted.** Two test names still stated the pre-`L8` contract. The assertions were right
    because the fixtures' dependents are approved, so the names were the only false part — and
    `docs/testing.md` makes the name part of the contract.
  - The round cap for this artifact is now spent (two judged rounds, plus one faulted launch that spends
    none). What stands is recorded above with the commands that produced it: `node --test` 332 tests, 332
    pass, 0 fail, 0 skipped; `npm run pack:check` 42 packed files against 6 entries, exit 0.

- **L11** — **`J3` could not run, and this is a fault, not a pass.** Two launches failed. The first returned
  no report at all ("assistant settled without a final report"), which under rule 11 is neither a pass nor a
  finding. The second was refused outright: `subagent_list_agents` now returns "No subagents defined", so
  `jd-judge-a` does not resolve and no judge in this family can be dispatched from this session. Two faulted
  attempts is where rule 11 hands the checkpoint to a human rather than to a third try, and a registry with
  no agents would fail the third the same way.
  What this leaves: the closing audit's **delivery** question is unanswered by an independent reader. The
  gate it would have re-run is answered, because the parent runs gates and a judge certifies none: at
  `e6541cb`, `node --test` reports 332 tests, 332 pass, 0 fail, 0 skipped, and `npm run pack:check` reports
  42 packed files against 6 entries, exit 0. What is *not* established is the audit's product — the reading a
  stranger gets, and whatever the record fails to name — and no sentence in this record claims it is.
  `J3` stays open for the next session that has a judge registry.

- **L12** — **`J3`, the closing audit, ran and did not pass clean.** Judge `jd-judge-a`, mode `SINGLE`
  (the `PAIR` budget was spent by `J1` and `J2`), read-only, at artifact `06e52396`, tree
  `8abb6f7a…0d74` — the merge of `origin/main 01db8e9` into this branch, done **before** the freeze so
  the audit would describe the tree that is delivered rather than `ff404e9` and a later merge. It
  reported `CLOSED-WITH-FINDINGS`: `S1`-`S9` met on the code, 13 findings (4 MAJOR, 7 MINOR, 2
  SUGGESTION), 5 things it could not verify, and no CRITICAL. Diagnosis of `L11` is closed: the
  registry resolves and the audit's product exists.
  - **The four MAJOR, all fixed in `762c291`.** `docs/architecture.md` said `src/lib` holds no I/O;
    `src/lib/evaluate.js:7` imports `existsSync`/`readFileSync` and is the first file there in the
    repository's history to import `node:fs` — the page contradicted its own layout map. `docs/testing.md`
    declared itself measured at its own commit with 6020 lines and 332 tests; the tree carried 6034 and
    333. `docs/method.md` said `approve` refuses unless `check` would pass, when it accepts exactly the
    two states `check` refuses — the page `README.md` sends a stranger to first. And three shipped
    surfaces still taught the rule `J2` refuted: `docs/cli.md`, `skill/SKILL.md` and
    `skill/references/03-estimate.md` said writing an approved estimate revokes the approval. `calc
    --write` leaves `status: approved` with a hash that no longer matches; `stale` is the only command
    that revokes. `L10`'s "taught everywhere it is stated" had reached eight surfaces and missed these
    three.
  - **`J3-011` fixed in `0646f7b`.** The `--help` surface that `J2` round 2 refuted had no test: the
    help test only checked that declared flags appear. One case now pins the approved-only sentence and
    the absence of the wider one.
  - **`J3-007`, `J3-009`, `J3-012` fixed in `762c291`.** The debt citations in `docs/testing.md` were
    recomputed against this tree (`tests/ci.test.js:185,207,208,213,216` and `tests/open-pr.test.js:763,773`;
    the third one, `:82`→`:96`, moved in the merge). The stdin invariant now names all five commands that
    never read it. `docs/artifacts.md` states the two blind spots of the normalized hash that only this
    record named: trailing whitespace is invisible to it, and a two-space hard break is trailing
    whitespace.
  - **`J3-005`, corrected here because the log is append-only.** The delivered range at `06e52396` is
    **2152 insertions, 185 deletions** over 22 files. `L10` published `1953`/`223`; no range I can
    compute produces it — two-dot, three-dot, with and without the record all differ. The two corrective
    commits add 32 insertions and 14 deletions over 8 files, and this entry moves the number again; the
    count that binds is the one the pull request reports.
  - **`J3-006`, corrected here for the same reason.** `L4`'s freeze digest `5cfb6bc5…a84ca10` describes
    no blob: the blob at `1331189` is `5cfb6bc5bc2d9e68550e76378e2c6bc7753ff1b5`, whose tail is
    `3ff1b5`. The published tail belongs to `b8a82fd`'s blob (`e638f465…da84ca10`), so the entry
    spliced one object's head onto another's tail. The other three freeze claims hold exactly.
  - **`J3-010`, corrected here.** The `S6` sentence still says the proof that `check` gains no write
    path is that `check.js` imports no `node:fs`. The conclusion holds, the premise no longer carries
    it: `check` calls `evaluateArtifact`, and `evaluate.js` imports `node:fs` — only `existsSync` and
    `readFileSync`, which is the fact that decides it.
  - **`J3-013`, named here.** `.gitignore` gained `.judge/` in this change — the parent's scratch for
    judge rounds — and `S9` says the change moves nothing else. It stays, and this entry is where the
    tenth line is accounted for.
  - **`J3-008` left the record for its own issue.** `README.md:83` says the shipped code imports four
    Node built-ins; `src/commands/install.js:13` adds `node:readline`, so there are five. Pre-existing
    and outside this change: **#78**.
  - **What the judge could not verify**, carried as it reported it: the `S9` falsifier (the 11-branch
    matrix was never committed — `T7` says so), the historical measurements of `L2` and the `J1`/`J2`
    rounds themselves, CI status for `06e52396` (no pull request existed at the freeze), the two
    projects under `docs/validation/`, and whether `public/funky-forge-diagram.jpg` still depicts the
    manual ritual — the caption at `docs/images/diagrams.md:76` asserts the rule `J3-004` refuted.
  - After the corrections, measured on this tree: `node --test` 334 tests, 334 pass, 0 fail, 0 skipped;
    `npm run pack:check` 42 packed files against 6 entries, exit 0.
  - **`S10` remains open by the repository's own rule**: issue #71 carries `type:feature` and no
    `status:approved`, so this branch is reviewable and not mergeable until a maintainer labels it.

- **L13** — **The scoped re-audit of `L12`'s corrections escalated, and it was right to.** Same judge,
  `SINGLE`, scope `06e52396..68f5f75` and nothing else: `DELTA: STILL-OPEN`, `VERDICT: ESCALATED`, 3
  findings. Every number in the delta checked out in its own runs — 2152/185 over 22 files at
  `06e52396`, 32/14 over 8 for the two corrective commits, tree `8abb6f7aa0c92c…640d74`, the corrected
  blob `5cfb6bc5…3ff1b5` against `b8a82fd`'s `e638f465…da84ca10`, the 83/162-line freezes, 6034/333 at
  the freeze against 6040/334 after, 26 test files, `node --test` 334/334/0/0 and `pack:check` 42
  against 6 with exit 0 — and the four rewritten claim groups are true of the code. What it found is
  what a scoped round exists to find: corrections that introduced their own defects.
  - **`JD-A-001`, MAJOR, fixed.** The recomputed list in `docs/testing.md` picked five real `typeof`
    lines, but `tests/ci.test.js:185` is the macOS job-name assertion — a parsed **workflow**, not an
    issue form. Only `:207,208,213,216` are issue-form fields. The parenthetical was the unchanged
    neighbour of a line I rewrote, which is how a correction leaves a family half-fixed: it now says
    "issue-form and workflow fields", and the count of eight still holds.
  - **`JD-A-002`, MINOR, fixed.** `docs/architecture.md` said `evaluate.js` reads "the artifact a
    command hands it". Nothing hands it an artifact: both callers pass `{cwd, phase}`
    (`src/commands/check.js:32`, `src/commands/approve.js:41`) and the module resolves every path
    itself, reading the phase artifact, the gate report, the approved dependents and the
    assumptions/estimate pair. The corrected sentence says that, and keeps the half that was true: it
    writes nothing.
  - **`JD-A-003`, MINOR, and the important one: the correction contradicted the command's own output.**
    `src/commands/calc.js:73` still prints "the estimate was approved; the body changed, so approval is
    revoked until it is re-gated", and `tests/calc.test.js:186` is named "writing on an approved
    estimate reports the revoked approval" — while the state stays `approved` with a mismatched hash,
    which is what this change established and what `stale` exists to revoke. **This also corrects
    `L12`'s count**: the "taught everywhere it is stated" sweep missed not three surfaces but five, and
    the two it did not reach are user-visible on the command line. `calc` is not this issue's command —
    `#73` owns the behaviour and therefore the message — so the page stops pretending they agree:
    `docs/cli.md` now states the mismatch and names `#73` in the row. The same claim survives in the
    caption at `docs/images/diagrams.md:76` ("why an edit revokes an approval"); whether the image
    shows it is still unverified, as the audit reported.
  - After this round: `node --test` 334 tests, 334 pass, 0 fail, 0 skipped; `npm run pack:check` 42
    packed files against 6 entries, exit 0. The judgment-day cap allows two scoped re-judgments for this
    artifact: the closing audit and this round are one each, so a second and final re-judgment over
    these corrections is what comes next, and nothing in this entry is a verdict about itself.

- **L14** — **The second and final scoped re-judgment escalated too, on the delta's account of
  itself.** `DELTA: STILL-OPEN`, `VERDICT: ESCALATED`, 2 findings; the three corrections it was sent
  to judge (`JD-A-001`, `JD-A-002`, `JD-A-003`) all hold on this tree.
  - **`JD-A-004`, MAJOR, fixed.** `L13` claimed the sweep "missed not three surfaces but five, and the
    two it did not reach are user-visible on the command line". False: at least two more were not on the
    command line. `skill/references/00-map.md` — shipped, inside the tarball — still said "Editing an
    approved artifact revokes its approval and marks every approved dependent `stale`", and
    `src/commands/calc.js:4` still said writing "revokes approval by the hash rule". Both are
    corrected in this entry's commit. **`L13`'s total is retired rather than corrected**: the number
    kept being wrong because each round published a count before the next surface was read. What holds
    is the list, with its owner: this change shipped four prose surfaces that taught the rule
    (`docs/cli.md`, `skill/SKILL.md`, `skill/references/03-estimate.md`, `skill/references/00-map.md`)
    and a code header that taught it (`src/commands/calc.js:4`); two more belong to #73 and are
    user-visible output rather than prose (`src/commands/calc.js:73`, and the test name at
    `tests/calc.test.js:186`). Seven named, none counted.
  - **`JD-A-005`, MINOR, fixed.** `L13` said the cap allows two scoped re-judgments and that "the
    closing audit and this round are one each", which makes the round it invited a third. The correct
    count: `J3` is the **initial** audit, and the scoped re-judgments are the two that ran after it —
    both now spent.
  - **The judgment-day cycle ends here, the only way its rule allows when findings remain after round
    two: `JUDGMENT: ESCALATED ⚠️`, handed to the maintainer, not answered by the parent.** Two rounds
    each found a real defect the round before had introduced, and a third round is not permitted. What
    the escalation means concretely: the code delivers `S1`-`S9` and both gates are green on this tree,
    and the documentation of the rule this feature implements has now been swept four times with a
    defect found in three of them — the last one shipped in the skill pack. The item both rounds
    left unverified is now closed the only way it could be: a mechanical sweep of every occurrence of
    "revok" under `docs/`, `skill/`, `src/` and `README.md` found one surface still teaching the
    refuted rule and no other — the caption at `docs/images/diagrams.md:76` — and it is corrected in
    this entry's commit. The image itself is still unread, and the spec it was drawn from draws
    EDIT → STALE, so the frame needs regenerating before it may be used to teach the rule.
  - Measured after this round: `node --test` 334 tests, 334 pass, 0 fail, 0 skipped; `npm run
    pack:check` 42 packed files against 6 entries, exit 0.
