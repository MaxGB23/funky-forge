# Philosophy

What funky-forge is trying to be, and the test a decision has to pass. Read it before proposing
something the rules do not already cover.

## Two purposes

1. **A price you can defend.** Every number traces back to a written artifact, an independent review and a
   human decision — instead of a spreadsheet nobody remembers building.
2. **A tool that refuses to let the method break by accident.** `check` fails with a sentence instead of
   warning and continuing. The method survives a long conversation, a compaction and a careless afternoon
   because its rules are executable, not memorised.

The CLI is read mostly by agents, and that is why its output is part of the product: one shape, the count and
the hash in the same place, one sentence per error. Coherence is not decoration — it is what lets an agent
work with less manual repair.

## The filter

One question decides: **does this make a price more defensible, or the method harder to break by accident?**

- If yes to either, it belongs in the tool and it wins arguments against taste.
- If neither, it is a preference. It may still be right, but it argues for itself and cannot borrow authority
  from this page.
- If the two purposes conflict, the second wins inside the CLI: refuse rather than guess, warn rather than
  block, and never decide on the human's behalf.

Exceptions exist. Each one is written where it applies, with the reason — not left for the next reader to
rediscover.

## Invariants

Each one settled a real decision. The decision is the proof; the sentence alone is not.

1. **Absence is not an error.** A report with no fingerprint warns (`GATE_REPORT_UNBOUND`); a report with a
   wrong one blocks. The tool says what it knows, not more.
2. **A rule that cannot be violated is executable; everything else is a prompt.** `check` refuses; prompts
   describe intent.
3. **The machine refuses before the human errs, and never answers for them.** Consent, approval and the tag
   stay human decisions.
4. **The record is frozen; the present is editable.** A settled RFC is corrected by a dated errata, a feature
   log is only appended to. Everything describing *now* is edited freely in its own pull request.
5. **A defect is an issue with a measured reproduction.** `check ok` is not evidence that the tool is right.
6. **Nothing is promised that the command does not do.** A release note is checked against the code before the
   tag, not after it.
7. **Zero dependencies, no build step, one maintainer.** Few files, no duplicated method, no state file.
8. **Review depth scales with risk, never with project size.** Review depth is the variable; the four phases are
   not.
9. **A review loop needs a stopping rule.** Rounds that never converge are a defect of the method, not proof of
   diligence — and how long that takes depends on the project, so the rule is explicit rather than felt.
10. **A backlog entry is a proposal, not a decision.** Each is argued on the day it is picked up; a disproved one
    is deleted with the reason in its place, never left to vegetate.
11. **Prove the experience with someone who is not the author.** Simulated runs by subagents across three
    complexities, including one operator outside tech, before calling a workflow usable.

## Non-goals

A new harness or runtime. A web UI with its own data model. An MCP server. Generating a stack from a brief
without review. Sending proposals or client communication. Replacing the agent's own delegation, memory or
tracking.

## How this page changes

It is a document, edited in a pull request like any other under `docs/`. Reversing an invariant is a larger
decision than editing this file: it takes its own RFC, because the record of why it was once true is worth more
than the edit.
