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

**Open at the session**: whether the hash belongs beside each `### R<n>-F<m>` block, whether an acceptance expires
when the body it was signed for changes, and how to tell a re-acceptance from a stale one.

## B12 — A format marker inside the gate report

**What**: artifacts carry `schema` and `method_version`; gate reports carry neither, so every future required key
will look like a typo to the tool and like a version break to the user.

**Evidence**: `skill/references/schemas/artifacts.md:62-72` and `src/lib/gate.js` (no version handling), against
`src/lib/artifact.js:36-37`. Second judge to raise it: `J1` round 2.

**Open at the session**: the field's name, whether it replaces or complements the package version, and what a
report with an unknown marker may still be used for.

## B13 — `approve` prints no warnings

**What**: `check` renders warnings; `approve` runs the same evaluation and prints only errors. A gate report with
no `artifact_hash` is approvable and the user is never told it is unbound — the report is silent at the exact
moment a human signs off.

**Evidence**: found while proving `S3`'s "never silent" at the approve boundary. The test that wanted to assert the
warning's presence had to assert its absence instead.

**Open at the session**: whether `approve` prints warnings like `check` does, whether `--strict` should reach it,
and whether "never silent" is a claim about `check` only — in which case the spec should say so.
