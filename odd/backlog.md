# Backlog — what we are deliberately not doing yet

A queue, not a plan. **Nothing here is a final decision.** Each entry is a proposal to be argued on the day a
session picks it up: the arguments that made it worth writing are here so the debate starts from evidence
instead of from memory, and each entry names what is still open. An entry that survives that session becomes an
issue or a feature document; an entry that does not is deleted with a line saying why.

Order is a default, not a commitment. The current work is the release bundle in `odd/tasks/release-bundle.md`;
the rows it delivers carry the task that carries them (`T#`), and the rest still wait for a session to pick
them up.

## B1 — A stopping rule for review rounds

**Answered by `odd/tasks/release-bundle.md` S9 and `T8`** — the rule is written in
`skill/references/revision.md` `## Convergence` and both copies in `docs/method.md`.

**What**: the method stated a convergence cap for `BLOCK` rounds only; `PASS_WITH_RISKS` rounds had no
stated cap, and `docs/method.md` said a deep phase "can take two or three" without a rule.

**Decision**: the default cap is two review rounds per phase; a third round and any further one is the
human's decision, recorded in `decisions.md` with its reason; a phase stops when a round returns no new
`blocker`/`high` finding. The judge family's two-round cap counts judged plan and claim rounds, a
different instrument; neither yields — both leave the third round to the human.

**Evidence**: run C needed 34 reviews for four documents (16/9/5/4), findings oscillating; runs D
(1/2/2/2) and E (1/2) stopped inside two.

## B2 — Simulated runs by subagents, at three complexities and one outside tech

*Its remainder — the cost table, the task commits and `J2` — is delivered by `odd/tasks/release-bundle.md`
`T10` and `T11`–`T14`.*

**What**: characters — not the owner — run the CLI on fictitious projects of small, medium and large complexity,
plus one non-technical operator, and report where they got stuck.

**Evidence**: run C is one scenario in one harness, written by the person who built the tool. It cannot say
whether a stranger finds the loop usable; it can only say the loop works. The page records "a second harness" and
"a non-technical user" as `not verified`.

**Open at the session**: what each character is told (nothing? the skill only? the README only?), how failure is
measured (stuck time, wrong command, abandonment), and whether the runs are published as validation pages D, E, F.
*Answered by `odd/tasks/release-bundle.md` S10 and S13 and `odd/tasks/b2-simulated-runs.md` S5 for runs D–F:
the character reads the frozen brief and gets the installed package and its skill in an isolated directory; the
primary outcome is one bit (B2 `S5`); each run is a validation page linked from `docs/validation/index.md`.
Still open here: validation with an independent real non-technical user (who interacts with the agent in natural
language, never CLI commands) and the second harness (`B7`).*

## B14 — What a project costs: time, tokens and money per phase

*Delivered by `odd/tasks/release-bundle.md` S10 and `T12`–`T14`.*

**What**: the same simulated scenarios `B2` runs are measured, not only read. Per phase and per review round: wall
clock, tokens in and out, how many gate rounds the artifacts took, how many corrections, and the money that
implies. Published as a table beside the validation page, so a small project and a complex one can be compared and
the difference read as a number instead of a habit. Later axis: the same scenario through a second harness, the way
Gentle Shell's repository benchmarks itself against Codex — same brief, same phases, comparable totals.

**Evidence**: the cost is measured but never priced. We know a brief took 16 reviews and four documents took 34; we
do not know whether a one-page project costs an hour or a day, or whether consumption follows complexity or follows
ceremony. Without that number, "the flow scales" stays a claim, and `B1`'s stopping rule has no budget to stop
against.

**What the benchmarks are for — the owner, verbatim, on 2026-12-14**: «los benchmarks son para tener evidencia de
una problematica actual, que mi prompt inicial del backlog debio mencionar. Un proyecto sencillo tardaba demasiado
en planear debido a constantes loops de verifiers, etc. Por eso ahora la idea es que se adapte a cualquier tipo de
proyecto, ya que haay diferentes complejidades, no queremos que un proyecto sencillo haga tantos loops gastando
tokens del usuario, es dinero de suscripciones o api keys. Por eso los benchmarks nos dirán esto, que ahora los
tiempos y costos de tokens sean acorde al tipo de proyecto a planear y costear, sea adaptativo y con evidencia de
que siempre se realiza lo necesario y justificado.» The measurement it asks for: wall clock and tokens (money at a
declared rate) by phase and by review round, read against the project's complexity, and the findings per round
read under the `B1` stopping rule — a phase stops when a round returns no new `blocker`/`high`, and a round past
the cap is the human's recorded decision — as the evidence that every round was necessary.

**Open at the session**: whether tokens come from the runtime or from an estimate; what a run's cost is attributed
to (phase, round, lens); whether the benchmark ships as a re-runnable script with a pinned commit and a fixed prompt
set, or as a published table only; which axis the owner cares about most — money per artifact or wall clock per
phase; and whether the cross-harness comparison runs this skill or each harness's equivalent flow.
*Answered by `odd/tasks/release-bundle.md` S10, T12 and T14: tokens are read from the runtime and never estimated
(`not measured` when it reports nothing); cost is attributed to phase and review round; the run identity records
the pinned commit, the tarball hash, the harness, the model and the prompt set; the table records both axes — money
at a declared rate and wall clock per phase. Still open: the re-runnable script, and the cross-harness comparison
(`B7`). Run G is the one small project run under the `B1` cap; the remaining gaps (tokens and run money not measured, per-phase wall clock not recorded, one small sample, no large-project price) are named in `docs/validation/index.md`.*

## B15 — Update the release skill and the contribution policies

**Asked by the owner on 2026-12-16**, verbatim: «Añade al backlog una tarea de actualizar la skill de release,
políticas de contribución, etc., deja que esté pendiente preguntarme qué cambios, aún no lo debatiremos para no
distraernos».

**What**: revisit `.agents/skills/release/SKILL.md`, `CONTRIBUTING.md`, `AGENTS.md`, `docs/release.md` and the
pull-request policy to match how the 0.4.0 cycle actually ran, as the owner lists.

**Open at the session**: which changes the owner wants in each of those files. Pending the owner's answers;
nothing is proposed here and it is not debated yet. Not part of 0.4.0.

## B3 — One human sentence per error code

**What**: every `check` error code gets a sentence a non-engineer understands, in the user's language, saying
what happened and what to do. The same sentence the agent reads aloud.

**Evidence**: a user who is not technical never reads the skill. They meet `GATE_REPORT_MALFORMED`, `MISSING_FIELD` or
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

<!-- B5 removed 2026-12-14 (T9 of odd/tasks/release-bundle.md): issue #80 is closed and the rule lives at
`skill/SKILL.md:76-80`, pinned by tests/skill.test.js. -->

<!-- B6 removed 2026-12-14 (T9 of odd/tasks/release-bundle.md): issues #73, #74, #77 and #78 are closed; #73
shipped in docs/releases/0.3.1.md. -->

## B7 — A second harness, for real

Recorded as `not verified` in `docs/validation/project-c.md`. One session, one harness, one model family.

## B8 — A policy for breaking the artifact formats

*Delivered by `odd/tasks/release-bundle.md` S8 and `T7`.*

`0.3.0` introduces the first change that refuses artifacts written by an older version. The repository has no
stated compatibility policy: `docs/release.md` covers tags, not formats.

**Open at the session**: whether `method_version` becomes the migration hook, how long a project can stay on the
old shape, and what the refusal says.

<!-- B9 removed 2026-12-14 (T9 of odd/tasks/release-bundle.md): issue #101 is closed and the reachability
test at tests/docs.test.js walks subdirectory pages. -->

## B10 — The method's vocabulary, for readers outside tech

Gate, stale, brief, gate report. Each is exact and each is opaque. Not a rename — a glossary the skill can point
at, so an agent explains rather than translates.

## B11 — Per-round binding of the gate report

*Delivered by `odd/tasks/release-bundle.md` S6 and `T4`–`T7`.*

**What**: the frontmatter key binds one body, and the file accumulates rounds. The tool re-enforces every round's
findings and acceptances on every run, so an acceptance a human signed for an older body keeps satisfying the
newer one.

**Evidence**: found twice, independently, by both judges of `J1` round 2 on `odd/tasks/gate-report-binding.md`;
the code at `src/lib/gate.js:96,103-107,118-124` is explicit.

**Owner**: the maintainer. **Open at the session**: whether the hash belongs beside each `### R<n>-F<m>` block,
whether an acceptance expires when the body it was signed for changes, and how to tell a re-acceptance from a
stale one.

## B12 — A format marker inside the gate report

*Delivered by `odd/tasks/release-bundle.md` S8 and `T4`–`T7`.*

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

The benchmark runs exist to answer the question quoted in `B14`: time and token cost follow the project's
complexity, adaptively, and every round and correction is necessary and justified.

**How to use this page at the end.** After `B2` and `B14`: read the criterion above, then the evidence they produced,
and answer three questions in writing, here, with the runs as citations — did a stranger plan a project with it; did a
small project cost what a small project can pay; and would the person in the first paragraph recognise the price the
tool produced as one they can defend. Anything short of yes is the next row of this backlog, not a release note.
