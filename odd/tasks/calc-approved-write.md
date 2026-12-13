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

**S2 — the design the owner adopted.** From issue #73, verbatim: "either mark the estimate's dependents `stale`, or
refuse the write without `--force` and say what `--force` costs. Exact output and the exit code are the design
decision". The design chosen is **refusal**, and its exact output is one line:

```
APPROVED_ESTIMATE_WRITE_REFUSED: estimate.md is approved and the table would change; run `stale estimate` first, or pass --force to write anyway
```

**S3 — the refusal is narrow.** `calc --write` refuses only when the estimate's frontmatter `status` is `approved`
**and** the rendered table differs from the region on disk. A byte-identical render writes normally and exits `0`,
because nothing changes and no lie is created.

**S4 — the exit code.** A refusal exits `2`, the documented meaning of "a decision the agent must resolve with the
human" (`src/lib/errors.js:4-6`). Freeing the approval is the human's decision.

**S5 — `--force` writes and keeps today's announcement.** `--force` performs the write and prints the existing
`APPROVED_CONTENT_CHANGED` line on stderr, exiting `0`: the deliberate repricing path, told what it costs.

**S6 — `calc` touches no frontmatter and no dependents.** Invariant 2 of `docs/architecture.md` and the header of
`src/commands/calc.js` both say the command rewrites only the region between the calc markers. Propagation to
dependents belongs to `stale`, which validates every target before the first write
(`src/commands/stale.js:70-87`). `calc` gains no propagation.

**S7 — the gate report keeps its fingerprint.** After a forced write the report names the old body, so `check`
reports `GATE_REPORT_STALE`. It is never cleared, never rewritten: clearing it would downgrade a real review to
`GATE_REPORT_UNBOUND`, and pasting the new hash is the fabrication `src/lib/gate.js` already refuses. The recovery
is a **light** re-gate of the re-rendered table, and the docs say *light*.

**S8 — the JSON path stops lying.** Today a `--json` consumer receives `ok: true` and exit `0` with the warning on
stderr (`src/commands/calc.js:72-79`). After this change a refused write returns `ok: false`, the error object
`{ code, message, artifact }`, and exit `2`.

**S9 — the surfaces that teach the old behaviour are updated.** `src/commands/calc.js:4,74`, `docs/cli.md` (catalogue
and capture), `docs/method.md` step 10 (the word *light*), and whatever the skill pack says about `calc --write`.

## Tasks

- **T1** — Failure tests first: refusal exits `2` and leaves the file byte-identical; a byte-identical render writes
  and exits `0`; `--force` writes, prints `APPROVED_CONTENT_CHANGED`, exits `0`; `--json` refusal is `ok: false` with
  exit `2`. Flip the pinned test at `tests/calc.test.js:186-191`. Route: inline. Commit: `test(calc): …`.
- **T2** — Implement the branch in `src/commands/calc.js` with S2's exact message and S4's exit code. Route: inline.
  Commit: `fix(calc): …`.
- **T3** — Update the surfaces of S9, including the word *light* in `docs/method.md`. Route: inline, same commit as
  T2 when the diff stays under ~400 changed lines.
- **T4** — Verification: the suite, `npm run pack:check`, and the four cases of T1 run by hand against a temp
  project, with the exact exit codes recorded.
- **J1** — Adversarial judgement of this plan before any code (funky-judge, `before-code` contract). Findings are
  corrections to the specs above, recorded here, not a separate document.

**Risk**: item 3 — `calc --write` is shared code whose unrefused path other behaviour uses (a draft estimate, a
never-approved estimate), so the change must prove those still write. Verification: the refusal test is paired with
the byte-identical and the draft cases, so a refusal that fires too widely fails a test.

## Log

- **L1** (issue #73, the owner's proposal, quoted in S1 and S2).
- **L2** — the owner's authorization, verbatim: "dale, vamos con tu recomendacion en ese orden, apoyate de
  funky-judge cuando sea necesario, hay escenarios de planes, afirmaciones, jueces como segunda opinion, etc."
- **L3** — the advisory (`funky-lakra`, 2026-12-13) recommended refusal over the automatic revocation the assistant
  had proposed, because revocation from `calc` breaks `docs/architecture.md` invariant 2 and the command's own
  header, and duplicates `stale`'s validate-then-write propagation. The owner adopted the advisory's recommendation
  as the basis of this plan.
- **L4** — the philosophy page names this decision as its first open seam: both answers claim the filter, and what
  decides is architectural (one writer per effect), not philosophical. Recorded in `docs/philosophy.md`,
  "Decisions this page leaves open" (`e0624e8`).
