# calc --write on an approved estimate (issue #73)

The command that creates a lying state must stop creating it. `calc --write` rewrites the body of an approved
estimate and leaves the approval standing, so the file says `approved` while its hash says otherwise.

## Specs

**S1 — the defect, from issue #73.** Verbatim, the owner's words:

> `funky-forge calc --write` rewrites the body of an approved estimate and leaves the approval standing.
>
> The recalculated table lives inside the body that `approved_hash` covers, so writing it moves the hash
> (`src/commands/calc.js:71`). The command notices — it prints `APPROVED_CONTENT_CHANGED` at `:73` — and then stops
> there: `status` stays `approved`, `approved_hash` keeps the old value, and the **dependents are untouched**. The
> proposal still prices scope the recomputation may have changed, and nothing marks it `stale`.
>
> …what must not survive is a file that says `approved` while the hash says otherwise.

The issue's line numbers are off by one in the current tree: read is `src/commands/calc.js:71`, write `:72`, print
`:74`. The quote stays verbatim; the correction lives here.

**S2 — the design the owner adopted.** From issue #73, verbatim: "either mark the estimate's dependents `stale`, or
refuse the write without `--force` and say what `--force` costs. Exact output and the exit code are the design
decision". The design chosen is **refusal**, and its exact output is one line, naming the cost the owner demanded:

```
APPROVED_ESTIMATE_WRITE_REFUSED: .funky-forge/estimate.md is approved and the write would change the body; run `stale estimate` then this command, or pass --force, after which the approval stands on a changed body and check reports APPROVED_CONTENT_CHANGED
```

The artifact is named as `.funky-forge/estimate.md`, the form `artifactPath('estimate')` prints everywhere else in
this command (`calc.js:46,68,78`).

**S3 — the refusal compares hashes, not bytes.** The predicate is `status === 'approved'` **and**
`bodyHash(document after the write) !== approved_hash`. Bytes are the wrong bar: `approved_hash` covers
`normalizeBody` (`src/lib/frontmatter.js:131-149`), which erases CRLF and trailing whitespace, so a hand-edited file
with different line endings renders "differently" while the approval — the hash — has not moved. Refusing there would
revoke a valid approval and stale an approved proposal. The approval is the hash (`docs/architecture.md:141-143`), so
the hash decides.

**S4 — the exit code is `2`, deliberately.** `src/lib/errors.js:4-6` documents `2` as "a decision the agent must
resolve with the human", which is what voiding an approval is. This diverges from `ALREADY_APPROVED`
(`src/commands/approve.js:88-97`, exit `1`, `docs/cli.md:116`), the nearest precedent, and the divergence is the
decision: `approve` refuses because the input is already in the requested state, while `calc` refuses because the
next move belongs to a person. The divergence is documented in `docs/cli.md` and in the skill's exit table, and a
test pins it, so nobody later reads it as an accident.

**S5 — `--force` is a new flag on `calc`.** `src/cli.js:52-55` declares only `write`, `json`, `help`, and
`tests/cli.test.js:16` pins that list. Adding it is a task of its own, and it carries the trap this repo already
filed as #74: the shared `FLAG_SPECS.force` summary is "overwrite files that differ from the shipped pack", so
without a `flagSummaries` override `calc --help` inherits the `install` sentence. The override reads: "write even
though the approval stands on a changed body".

**S6 — `--force` writes and keeps today's announcement.** It performs the write and prints the existing
`APPROVED_CONTENT_CHANGED` line on stderr, exiting `0`: the deliberate repricing path, told what it costs.

**S7 — `calc` touches no frontmatter and no dependents.** Invariant 2 of `docs/architecture.md:134-139` and the
header of `src/commands/calc.js:1-6` both say the command rewrites only the region between the calc markers.
Propagation belongs to `stale`, which validates every target before the first write (`src/commands/stale.js:70-87`).
`calc` gains no propagation.

**S8 — the gate report keeps its fingerprint, and the re-gate follows the depth rules.** After a forced write the
report names the old body, so `check` reports `GATE_REPORT_STALE` (`src/lib/evaluate.js:66-77`). It is never cleared
— clearing it downgrades a real review to `GATE_REPORT_UNBOUND` (`src/lib/gate.js:99-104`) — and never re-pasted: the
validator cannot tell a hash written before the review from one written after it, and the code declines even to
quote a hash for that reason (`gate.js:88-104`). The re-gate is the one the method's depth rules give an estimate,
which is `deep` by default and by the money at stake (`docs/method.md:10,41,53-54`) — **the plan does not promise a
light re-gate**, because the method would not grant one.

**S9 — the JSON path stops lying, in the shape the command already uses.** Today a `--json` consumer receives
`ok: true` and exit `0` with the warning on stderr (`calc.js:72-79`). A refused write returns `ok: false`, an
`errors` array — the shape every other `--json` failure in this command emits (`calc.js:126-129`) — and exit `2`.

**S10 — every surface that teaches the old behaviour is updated.** `src/commands/calc.js:4,74`; `src/cli.js`
(flags plus the `flagSummaries` override); `tests/cli.test.js:16`; `docs/cli.md` (catalogue, exit table, captures);
`docs/method.md` step 10; and the skill pack, which today teaches the defect outright: `skill/SKILL.md:84-86` and
`skill/references/03-estimate.md:78-82` say the approval stands until `stale` revokes it, and
`skill/references/00-map.md:69` hard-codes `calc`'s exits as "0 ok, 1 invalid input". The pack change ships with the
version bump the repo pairs with a skill edit (`37f8c4b`: manifest, `skill/SKILL.md:4`, docs captures).

## Tasks

- **T1** — Failure tests first: refusal exits `2` and leaves the file byte-identical; a write whose **hash** is
  unchanged passes and exits `0`; `--force` writes, prints `APPROVED_CONTENT_CHANGED`, exits `0`; `--json` refusal is
  `ok: false` with an `errors` array and exit `2`; **a `draft` estimate writes and exits `0`** (the unrefused path
  the risk line names — `tests/calc.test.js:127-138` and `:140-149` already cover the draft and the missing-region
  cases, and they must stay green). Flip the pinned test at `tests/calc.test.js:186-191`.
- **T2** — Implement the branch in `src/commands/calc.js` with S2's message, S3's hash predicate and S4's exit code.
- **T3** — `--force`: `src/cli.js` flags plus `flagSummaries`, and `tests/cli.test.js:16`.
- **T4** — S10's surfaces, including the skill pack and the version bump the suite pins
  (`tests/skill.test.js:78`, the three `docs/cli.md` captures).
- **T5** — Verification: the suite, `npm run pack:check`, and the five cases of T1 run by hand against a temp
  project, with exact exit codes recorded.
- **J1** — Round 1 returned `PASS_WITH_FINDINGS`; the twelve findings are the corrections above. Round 2 attacks the
  corrections.

**Risk**: item 3 — `calc --write` is shared code whose unrefused path other behaviour uses (a draft estimate, a
never-approved one, an unchanged render), so the change must prove those still write. Verification: the refusal
test is paired with the hash-unchanged, the draft and the missing-region cases in T1, so a refusal that fires too
widely fails a test.

## Log

- **L1** (issue #73, the owner's proposal, quoted in S1 and S2).
- **L2** — the owner's authorization, verbatim: "dale, vamos con tu recomendacion en ese orden, apoyate de
  funky-judge cuando sea necesario, hay escenarios de planes, afirmaciones, jueces como segunda opinion, etc."
- **L3** — the advisory (`funky-lakra`, 2026-12-13) recommended refusal over the automatic revocation the assistant
  had proposed, because revocation from `calc` breaks `docs/architecture.md` invariant 2 and the command's own
  header, and duplicates `stale`'s validate-then-write propagation. The owner adopted it as the basis of this plan.
- **L4** — the philosophy page names this decision as its first open seam: both answers claim the filter, and what
  decides is architectural (one writer per effect), not philosophical (`docs/philosophy.md`, `e0624e8`).
- **L5** — `J1` round 1, `jd-judge-a`, verdict `PASS_WITH_FINDINGS`, twelve findings. All twelve are corrections to
  the specs, in the order they were raised: `--force` needs `src/cli.js` and inherits the `install` summary (S5, T3);
  byte-identity is the wrong bar, `approved_hash` covers `normalizeBody` (S3); exit `2` diverges from
  `ALREADY_APPROVED`'s `1` and the divergence was undocumented (S4); "light re-gate" contradicts the estimate's deep
  default (S8); a single error object where every other failure emits `errors` (S9); the message named the escape but
  not its cost (S2); `estimate.md` instead of the artifact path this command prints (S2); "gate.js refuses a pasted
  hash" overstates what a validator can see (S8); the risk paragraph claimed a draft case the tasks never scheduled
  (T1, Risk); the skill pack teaches the old behaviour in three places and the bump was unmentioned (S10);
  the pre-existing lie needed a rule (S3, hash rule chosen); S1's cited lines were off by one (S1).
