# Backlog — what we are deliberately not doing yet

A queue, not a plan. **Nothing here is a final decision.** Each entry is a proposal to be argued on the day a
session picks it up: the arguments that made it worth writing are here so the debate starts from evidence
instead of from memory, and each entry names what is still open. An entry that survives that session becomes an
issue or a feature document; an entry that does not is deleted with a line saying why.

Order is a default, not a commitment. The chain of trust (#82) is being closed first; everything below waits.

## B1 — A stopping rule for review rounds

**What**: the method says every phase gets an independent review and never says when to stop. A feature document
records the cap for its own rounds, and the skill states the default.

**Evidence**: validation run C needed 34 reviews for four documents — 16 for a one-page brief, 9, 5, 4 — and the
findings per round oscillated (8, 5, 3, 3, 2, 8, 5, 2, 8, 7) instead of converging. Rounds 4 to 16 of the brief
produced smaller and smaller findings.

**Open at the session**: the stopping condition (no blocker or high in a round?), and whether more than three
rounds needs the user to ask for them. The cap interacts with `judgment-day`'s own cap; one of the two has to
yield, and the record should say which.

## B2 — Simulated runs by subagents, at three complexities and one outside tech

**What**: characters — not the owner — run the CLI on fictitious projects of small, medium and large complexity,
plus one non-technical operator, and report where they got stuck.

**Evidence**: run C is one scenario in one harness, written by the person who built the tool. It cannot say
whether a stranger finds the loop usable; it can only say the loop works. The page records "a second harness" and
"a non-technical user" as `not verified`.

**Open at the session**: what each character is told (nothing? the skill only? the README only?), how failure is
measured (stuck time, wrong command, abandonment), and whether the runs are published as validation pages D, E, F.

## B14 — What a project costs: time, tokens and money per phase

**What**: the same simulated scenarios `B2` runs are measured, not only read. Per phase and per review round: wall
clock, tokens in and out, how many gate rounds the artifacts took, how many corrections, and the money that
implies. Published as a table beside the validation page, so a small project and a complex one can be compared and
the difference read as a number instead of a habit. Later axis: the same scenario through a second harness, the way
Gentle Shell's repository benchmarks itself against Codex — same brief, same phases, comparable totals.

**Evidence**: the cost is measured but never priced. We know a brief took 16 reviews and four documents took 34; we
do not know whether a one-page project costs an hour or a day, or whether consumption follows complexity or follows
ceremony. Without that number, "the flow scales" stays a claim, and `B1`'s stopping rule has no budget to stop
against.

**Open at the session**: whether tokens come from the runtime or from an estimate; what a run's cost is attributed
to (phase, round, lens); whether the benchmark ships as a re-runnable script with a pinned commit and a fixed prompt
set, or as a published table only; which axis the owner cares about most — money per artifact or wall clock per
phase; and whether the cross-harness comparison runs this skill or each harness's equivalent flow.

## B3 — One human sentence per error code

**What**: every `check` error code gets a sentence a non-engineer understands, in the user's language, saying
what happened and what to do. The same sentence the agent reads aloud.

**Evidence**: a user who is not technical never reads the skill. They meet `GATE_REPORT_STALE`, `MISSING_FIELD` or
`STALE_ARTIFACT` and decide there whether the tool is for them. The method's own vocabulary — gate, stale,
hash — is developer talk.

**Open at the session**: whether the sentence lives in the code, in a translation table, or in the docs only; and
how `--language` interacts with it.

## B4 — Coherence of what the CLI prints

**What**: one shape for every command's output — the same header, the same indentation, the same place for the
count and the hash, the same exit code echo.

**Evidence**: this session read `check`, `approve`, `stale`, `creates` output dozens of times. The formats differ
enough that a human skims them, and an agent parsing them has to special-case each one. Coherence is not
cosmetics when the reader is a model: it is fewer mistakes per call.

**Open at the session**: how far to go without breaking the byte-identity that tests pin, and whether `--json`
becomes the canonical surface with the human text derived from it.

## B5 — The correction step must prove its own edit (#80)

Filed as issue #80, type:docs. Parked by the owner. It stays here until a session picks it up.

## B6 — Known debt: #73, #74, #77, #78

`calc --write` leaving a lying approval (#73), `init --help` misdescribing `--force` (#74), `pr-policy` reading
stale labels from the event payload (#77 — it already failed one real pull request), the README naming four Node
built-ins when there are five (#78).

## B7 — A second harness, for real

Recorded as `not verified` in `docs/validation/project-c.md`. One session, one harness, one model family.

## B8 — A policy for breaking the artifact formats

`0.3.0` introduces the first change that refuses artifacts written by an older version. The repository has no
stated compatibility policy: `docs/release.md` covers tags, not formats.

**Open at the session**: whether `method_version` becomes the migration hook, how long a project can stay on the
old shape, and what the refusal says.

## B9 — Validation pages outside the reachability test

**Done**: the test now walks  and follows links transitively; six orphaned pages were linked (#101).

`docs/validation/project-c.md` is a subdirectory page: the documentation test reads the root `README.md` and
covers top-level `docs/*.md` only, so no test fails if that page becomes unreachable. Found by the claim audit of
run C.

## B10 — The method's vocabulary, for readers outside tech

Gate, stale, brief, gate report. Each is exact and each is opaque. Not a rename — a glossary the skill can point
at, so an agent explains rather than translates.

## B11 — Per-round binding of the gate report

**What**: the frontmatter key binds one body, and the file accumulates rounds. The tool re-enforces every round's
findings and acceptances on every run, so an acceptance a human signed for an older body keeps satisfying the
newer one.

**Evidence**: found twice, independently, by both judges of `J1` round 2 on `odd/tasks/gate-report-binding.md`;
the code at `src/lib/gate.js:96,103-107,118-124` is explicit.

**Owner**: the maintainer. **Open at the session**: whether the hash belongs beside each `### R<n>-F<m>` block,
whether an acceptance expires when the body it was signed for changes, and how to tell a re-acceptance from a
stale one.

## B12 — A format marker inside the gate report

**What**: artifacts carry `schema` and `method_version`; gate reports carry neither, so every future required key
will look like a typo to the tool and like a version break to the user.

**Evidence**: `skill/references/schemas/artifacts.md:62-72` and `src/lib/gate.js` (no version handling), against
`src/lib/artifact.js:36-37`. Second judge to raise it: `J1` round 2.

**Owner**: the maintainer. **Open at the session**: the field's name, whether it replaces or complements the
package version, and what a report with an unknown marker may still be used for.

<!-- B13 removed 2026-12-04: it claimed `approve` prints no warnings. It does — `src/commands/approve.js`'s
report loop renders every warning on the success path, observed with `warning: GATE_REPORT_UNBOUND` and exit 0.
The entry was written from a failing assertion of mine, not from the code. -->

<!-- The last step, added 2026-12-14 at the owner's request: after `B2` and `B14` have run, read this again. -->

## Last — read the owner's brief again, and judge the result against it

Every row above is a defect in the tool, the method or its wording. None of them is the question the project was
started to answer. The owner's own statement, recorded on 2026-12-12 and preserved in substance rather than
paraphrased, is the measure:

> "esta es nuestra filosofía, ayudar a todos los que como yo, empezamos sin saber cobrar y regalar nuestro trabajo
> por querer sentirnos validados."

**Who it is for, in the order the need is greatest**

1. **Junior developers.** Inexperienced, and they do not know how to charge. Many price low to get hired, giving
   work and time away to feel accepted. The tool exists so they produce a price they can defend instead of one they
   apologise for.
2. **Senior developers.** It serves them too, and there the flow has to scale: a long gated flow is justifiable when
   the project carries real money and real architecture.
3. **People outside tech.** It should help them too, with the agent guiding and the verifiers holding the line for
   someone who has never planned a project.

**It scales, and scaling is not more ceremony.** A system for a company earning millions is not the same job as a
small business in a small, cheap city such as Acámbaro, Guanajuato. Same four phases; the depth of review, the size
of the artifacts and the length of the loop follow the money and the risk, never habit.

**The measured pain to answer**: revisions after every verify, round after round, until the method costs more than
the project can pay. Measured in this repository: 34 reviews for four documents; 16 for a one-page brief; findings
per round oscillating (8,5,3,3,2,8,5,2,8,7) instead of converging.

**The success criterion, in the owner's words**: run tests simulating real scenarios, documented as evidence that
the tool actually works and adapts to each person, team and project.

**How to use this page at the end.** After `B2` and `B14`: read the criterion above, then the evidence they produced,
and answer three questions in writing, here, with the runs as citations — did a stranger plan a project with it; did a
small project cost what a small project can pay; and would the person in the first paragraph recognise the price the
tool produced as one they can defend. Anything short of yes is the next row of this backlog, not a release note.
