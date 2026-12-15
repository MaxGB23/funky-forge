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

## Who it is for

**Junior developers first.** They are the reason the tool exists: inexperienced, they do not know how to price,
and many charge low just to be hired — gifting work and time to be accepted. What they need is a price they can
defend instead of one they apologise for.

**Senior developers next.** The flow has to scale for them: a long, gated flow is justifiable when the project
carries real money and real architecture.

**People outside tech last, and not yet served.** It is an agent-assisted tool, so the agent can guide someone
who has never planned a project and the verifiers hold the line the person cannot hold yet.

## The scale

The same four phases serve a company that earns millions and a shop in a small, cheap city — not the same depth.
Acámbaro is not a client with a cloud budget: review depth, artifact size and the length of the loop follow the
money at stake and the risk, never habit. **A flow that makes a small project eternal is a defect of the method,
not proof of care.**

Which of the two does what: **risk decides how deep, the money at stake decides how many rounds that depth may
run.** A high-value project with no risk signal does not get a heavier review; it gets a larger correction budget.
That is what keeps this page compatible with the RFC's "risk, not project size or an arbitrary threshold".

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

1. **Absence is not an error.** A report with no fingerprint warns (`GATE_REPORT_UNBOUND`); a report
   naming a body other than the standing one is not an error, because the report says what the reviewer
   read and `approved_hash` binds what the human approved. The tool says what it knows, not more — and
   demanding that a report name a body it did not read would require a lie, not a check.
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
8. **Depth follows what is at stake, never habit.** Review depth is the variable; the four phases are not. How
   much a mistake costs the client decides how hard the gates push.
9. **A review loop needs a stopping rule.** Rounds that never converge are a defect of the method, not proof of
   diligence — and the cost of the loop has to fit what the project can pay, so the rule is explicit rather than
   felt. Measured: 34 reviews for four documents, findings oscillating instead of converging.
10. **A backlog entry is a proposal, not a decision.** Each is argued on the day it is picked up; a disproved one
    is deleted with the reason in its place, never left to vegetate.
11. **Prove the experience with someone who is not the author.** Simulated runs by subagents across three
    complexities, including one operator outside tech, documented as evidence that the method adapts to each
    person, team and project — never as a testimonial.

## Decisions this page leaves open

Written on 2026-12-13, after an advisory read the page against the code. Naming these is the honest alternative to
letting a session re-derive them — and to asking this page a question it structurally cannot answer.

1. **Where the tool refuses and where it corrects.** Resolved above, in *Invariant 3*: `calc --write` on an
   approved estimate refuses — exit `2`, one line naming both ways out — instead of revoking anything, because one
   writer per effect (`docs/architecture.md`, invariant 2) keeps `stale` the only command that voids an approval.
   Owner: closed here, by the refusal issue #73 designed; `--force` writes the body anyway and says what that costs.
2. **Money against risk signal.** Resolved above, in *The scale*: risk sets depth, money sets the loop budget.
   Owner: closed here; the trigger list still has no money term, and does not need one.
3. **Who owns the fourth round** — resolved by the stopping rule (`B1`): the default cap is two review rounds
   per phase and a third round is the human's decision, recorded with its reason; the machine does not count
   rounds. Acceptances and resolutions are bound to the body they were signed for (`B11`).
4. **Which reader the error bytes serve first** — the agent (coherence, parseable shapes) or the person
   (one human sentence per code). Both claim purpose 2. Owner: `B3` with `B4`.
5. **How much evidence is enough** to satisfy invariant 11. The admissibility list is the missing definition:
   who is at the keyboard, what they were given, which failures count, what is published. Owner: `B2`.
6. **The cost of the third audience** against invariant 7 — translations, a maintained glossary and scenario kits
   are surface one maintainer pays for. Owner: `B10`, and a translation decision nobody has made.

## Non-goals

A new harness or runtime. A web UI with its own data model. An MCP server. Generating a stack from a brief
without review. Sending proposals or client communication. Replacing the agent's own delegation, memory or
tracking.

## How this page changes

It is a document, edited in a pull request like any other under `docs/`. Reversing an invariant is a larger
decision than editing this file: it takes its own RFC, because the record of why it was once true is worth more
than the edit.
