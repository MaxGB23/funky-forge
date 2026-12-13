# Judges, RDD, and what one issue actually showed

Feedback for the `funky-judge` skill and for the receipt-driven-development switch, written after taking **one
issue** — #73 — from a plan to a merged commit through both, on 2026-12-13. Everything below is what the run
produced, not what the method promises.

## The numbers

| Stage | Artifact | Findings | Cost |
|---|---|---|---|
| `J1` round 1 | the plan | 12 (7 warning, 5 note) | one read-only agent, minutes |
| `J1` round 2 | the corrections | 7 (3 warning, 4 note) | one read-only agent, minutes |
| Native review, first transaction | the code | 3 CRITICAL, all one root cause | 3 reviewers + refuter + validator, ~10 min |
| Targeted validator | my first correction | **rejected** — a named regression | one validator run |
| Independent verifier | the same candidate | `FAIL`, 2 findings (one the review missed) | one read-only agent, its own fixtures |
| Native review, second transaction | the corrected code | **approved**, 5 advisory | 3 reviewers, ~8 min |
| Total | | **27 findings, 1 rejected correction, 1 stopped transaction** | |

Every CRITICAL was real. Every one was mine. None was found by the author of the code.

## What each layer catches, and it is not the same thing

**A judge catches intent, before there is code.** The 19 plan findings were about lines that pointed at the wrong
file, a comparison chosen for the wrong reason, a message that promised something the command would not do, a spec
that scheduled an edit to a document with nothing to correct. A judge reading the code afterwards could not have
found them, because they existed only in the plan.

**RDD catches the artefact, and only once it exists.** Three reviewers, blind to each other, found the one defect no
document review could see: `--force` on an approved record with no usable hash wrote the body and **exited `0`
printing nothing**, against its own documentation. The plan said the right thing; the code did another.

**The targeted validator catches the correction.** This is the most valuable event of the day. My fix moved the
unusable-hash check behind a `bodyWouldChange` guard, which let a non-forced no-op write slip through — a
contradiction with a documented refusal. Nothing else in the flow would have caught it before merge, because my own
tests asserted the behaviour I had just invented.

**The independent verifier catches what the review is not looking for.** It found the partner defect — a
byte-identical write refused with a false cause — using its own fixtures and a baseline tree. Two readers with
different instructions found different defects in the same diff; neither was redundant.

## What surprised me

1. **The judge was strongest on citations, and it mattered.** Off-by-one line numbers, a test misattributed as
   covering a case it did not, "pins that list" for a test that only checks the list appears in help. In a repository
   whose records trade in exact references, a wrong citation is a future false claim.
2. **Round 2 is not a re-run; it is a different question.** Round 2 on the plan attacked the corrections and found
   six more, including that one of my "fixes" scheduled an edit with no content. Two rounds, two passes of real
   value. The cap is right.
3. **A stop is a feature, and a costly one.** The validator rejecting the correction ended the transaction. The cost
   is a whole new review with its own consent. The benefit is that the documented contradiction never shipped. The
   right conclusion is not "avoid stops" but "get the correction right the first time, and prove it with a test that
   would fail on the wrong fix".
4. **My confidence is the recurring defect.** Six false statements in one session, each asserted plainly, each caught
   by a reader who ran the code. The judges' value is not that they are smarter; it is that they are **not the
   author**.

## Where the flow hurt

1. **A correction that is not itself tested re-opens the defect.** The plan's correction was test-first; the code's
   correction was not, and it was rejected. A correction needs its own RED test in the plan, not only a sentence.
2. **Manual bindings are fragile.** The review's collect bindings are long opaque JSON; copying one while the tree
   moved produced `collectBinding is missing or stale`. The coordinator recovers, but the human sees a stop.
3. **Abbreviated commit ids are refused** by `inspect` (`base-ref-unresolvable`) with a message that says why — good
   — but the failure arrives after a model run was spent on the assessment.
4. **Weighing advisory findings.** The approved review left five advisory findings that are real and unfixed:
   inverted `--force` wording in three surfaces, a help summary that omits `--write`, a duplicated explanation, an
   off-by-one reference, and an untested restore path. They are not corrections, so they now live in a PR body and a
   merged history instead of a backlog file with an owner. That is a gap in the handoff, not in the review.

## What I would change in the judge skill

- **Rank the attack by consequence, not by list order.** The question that mattered most was "is the predicate
  sound", and it was one of seven. The skill should make a round name *which finding would change the design* first.
- **Require a correction round to state the test that would fail on the wrong fix.** Round 2 caught my fix by reading;
  a test-first requirement in the *plan* would have caught it before a validator spent a run.
- **Make "cap spent" an explicit output.** I wrote it into the artifact's log by hand. A sentence the skill emits —
  "two rounds spent, a third is a human decision" — would stop the next session from reopening by reflex.
- **Point a judge at the code when the decision is architectural.** The philosophy page could not arbitrate #73; the
  architecture invariant could. The skill's dispatch should say so, because asking a document a structural question
  wastes a round.
- **One line on what a judge cannot see.** It cannot see a defect that requires a program to exist. Saying it in the
  contract would stop the false comfort of "the plan passed two rounds".

## What to keep exactly as it is

- **Blindness.** Two rounds, no memory of the previous finding list, produced genuinely different findings.
- **The `Verify:` line at dispatch.** It is what made the verifier run the code instead of trusting the brief, and it
  is the reason it found a defect the review had not.
- **The bounded correction.** One correction, rejected, and then a human decision. Without the bound, the third
  attempt would have been mine to rationalise.
- **`J<n>` as a row in the feature document.** A checkpoint that is not a task-table row does not exist; the plan's
  `J1` entry is what made two rounds of findings land in the specs instead of a chat message.

## The gap neither layer fills

Both layers verify **the change**. Neither says whether a person who is not the author can plan a project with the
tool, which is the owner's stated success criterion. That is `B2`: four simulated scenarios, three complexities and
one operator outside tech, documented as evidence. Until that exists, no review result here is evidence about the
product — only about the code.
