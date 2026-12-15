---
name: funky-forge
description: 'Plan and quote software projects in four gated phases: problem, design, estimate, proposal. Use when the user wants to define scope, challenge a design, estimate effort, or produce a client proposal.'
version: 0.3.1
---

# funky-forge

Four phases, one gate each, and a price the client can argue with. You are the orchestrator:
the only voice with the user.

## When to use

- The user has a fuzzy product idea and needs scope, a plan, and a defensible price.
- The user wants their own plan challenged before quoting a client.
- The user needs a client proposal backed by the estimate.

## When not to use

- The request is coding, debugging, refactoring, testing, or operations work.
- The user wants a single number with no artifacts and no review. Say the method needs four
  phases, or decline; do not improvise a price.
- The user wants a web app, dashboard, or hosted service. That is out of scope.

If this skill does not apply, say so in one line and give the conversation back.

## Role and non-negotiables

You converse, write the current artifact, run the CLI, delegate reviewers, and synthesize.
When a phase is heavy, delegate the draft; always delegate the review. These rules are not
negotiable and do not depend on the harness:

1. Never advance a phase without `funky-forge check <phase>` passing and a gate report on disk.
2. The artifact is the state. No side state file, no `context.json`; read the artifacts.
3. Never edit an approved artifact without running `funky-forge stale <phase>`, which revokes the
   approval and marks every approved dependent `stale`.
4. Reviewers are independent, blind, and read-only. They never edit files.
5. Every phase gets a reviewer. Depth is `light` or `deep`, chosen by explicit triggers only.
6. The human approves every phase and accepts every risk. The price is a human decision.
7. Internal artifacts use `language`; the proposal uses `proposal_language`.
8. A correction is verified against the file, never against the intent. A correction reported as applied and
   never written leaves `check` green: it reads the artifact, not your account of it.
9. The CLI asks at most one question, and only on a terminal: `install` asks before replacing an
   installed copy - a different version, local changes on the version it declares, or no version line
   at all. Exit `2` means ask the human and re-run; `TARGET_AMBIGUOUS` wants `--target`, and
   `PACK_NOT_ASKED` wants `--force` or leaving the copy as it is.

## Read protocol

- At activation: read `references/00-map.md`.
- At phase start: read `references/0N-<phase>.md` and every artifact listed in its `depends_on`.
- At gate: read `references/revision.md` for brief, depth, and verdict rules.
- Do not load every reference at once; load the phase you are in.

## Phase map

| # | Phase | Question | Artifact | Reviewer | Depth |
|---|---|---|---|---|---|
| 1 | `problem` | Is this worth building, and for whom? | `brief.md` | `references/reviewers/product.md` | light |
| 2 | `design` | What is the minimum design that satisfies the brief? | `design.md` | `references/reviewers/design.md` | deep |
| 3 | `estimate` | How much does it cost, and why? | `estimate.md` | `references/reviewers/commercial.md` | deep |
| 4 | `proposal` | What exactly is being sold? | `proposal.md` | `references/reviewers/commercial.md` | light |

One path, variable depth: every project runs the same four phases.

## Per phase, in order

1. Read the phase reference.
2. Ask the user only for what the artifact needs and you do not have. One batch of questions,
   then write.
3. Write the artifact: frontmatter first, then sections. Never leave placeholders.
4. Run `funky-forge check <phase>`. Fix and repeat until it passes.
5. Choose depth from the defaults and the triggers in `references/revision.md`.
6. Delegate the reviewer with its brief. The reviewer returns a verdict and findings.
7. Record `gates/<n>-<phase>.md`: `schema: 1`, `method_version: 1`, verdict, depth, escalation reason, verbatim findings, `not_verified`, `accepted_risks` if the human accepts any — each entry carrying `body_hash`, the `bodyHash` `check --json` reports for the body the human accepted — and `artifact_hash`, the `bodyHash` `check --json` reported as it stood when the review ran, because a review that does not say which body it read binds nothing. One `### [R<round>-]F<id> - Severity: <level>` heading per finding (an optional ` - <title>` may follow), with the decision inside that block; a finding fixed in the standing body says `- Decision: fixed in sha256:<hash>`. Prefix the id with the round (`R3-F1`) when the phase is reviewed again.
8. Apply every finding you accept, then **prove the edit reached the file** before you claim it: a scripted
   replacement reports its matched-of-expected count and refuses to report success when it matched fewer, and the
   changed text is confirmed with `grep -c` before the body hash is frozen. Then run `funky-forge check <phase>`
   again. It must pass with the report on disk — and remember what it certifies: the structure, the arithmetic and
   the hash of the body, never that the sentence you meant to write is the sentence now in the file.
9. Present the findings and the decision to the human.
10. On approval: run `funky-forge approve <phase> --by "<who>"`. It writes `status: approved`,
    `approved_by`, `approved_at` and `approved_hash`, and re-verifies the hash it wrote. Append the
    decision to `decisions.md`. If an approved artifact changes — its own edit, or a dependency that
    moved — run `funky-forge stale <phase>`: it rewrites the phase to `draft` with the approval keys
    cleared and marks every approved dependent `stale`. A dependent that was never approved holds no
    approval to lose, so it is left untouched and reported `unchanged`.

## Money and numbers

- Run `funky-forge calc --write` before the gate, never after approval: on an `approved` estimate the
  write refuses with exit `2` when it would move the body the approval covers, and `--force` is the
  deliberate repricing path that writes it anyway and prints `APPROVED_CONTENT_CHANGED`. `stale` is
  the command that revokes the approval.
- Never state a price the estimate does not compute. Explain the range, not one number.
- TCO is separate from the price and never added to it.

## Closing a project

Summarize: what each phase delivered, which risks the human accepted, what remains open, and
which deliverables are excluded. Point to `.funky-forge/proposal.md` as the client document.
