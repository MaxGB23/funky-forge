# B2 — Simulated runs, D and E first

Evidence that a stranger can plan a project with this tool, and what it costs. Two runs approved to start: the small
bakery and the distributor that run C already measured.

## Specs

**S1.** The owner's decision, verbatim: «Dos corridas ahora: D y E». `F` (large, a company earning millions) and `G`
(a domain expert from another field) wait for what these two show.

**S2.** A run's character reads the frozen brief in `odd/scenarios/` and nothing else about this repository: not
`odd/backlog.md`, not `docs/validation/`, not `src/`. The repository contains the measured pain and a fully worked
answer; a character who has read it is the author in a mask, and that is the one error that cannot be re-scored.

**S3.** What the character is given is what npm delivers: the installed package and its skill. Nothing is staged or
explained by the parent, because the skill's own read protocol decides what is read next.

**S4.** Each brief is frozen and committed **before** its run, and a blind judge reads it first for two leaks: method
vocabulary (`phase`, `gate`, `round`, `estimate`, `approve`), and any statement of expected size or number of rounds.
A brief that fails is rewritten before the run, never after.

**S5.** Primary outcome, one bit, scored from the transcript by a reader who did not run it: did the run end with an
approved proposal whose price the client can restate as summable lines. A run that cannot answer that is a defect of
the run, not a finding of the method.

**S6.** Secondaries, all countable without judgement: wall clock per phase; tokens in and out **read from the runtime
and never estimated**, with the command recorded, and "not measured" written plainly when the runtime does not report
them; money at a rate that is declared, never implied; `check` failures by error code; rounds per phase with the
sequence of findings per round, because oscillation is the diagnosis; commands issued and their exit codes; where a run
stalled, with the code that was on screen.

**S7.** Two failure classes, named separately in every page: a **human** error (misused a documented command) and a
**tool or documentation** defect (did what the skill says and it did something else). Only the second is a finding
against the product.

**S8.** Publication: one page per run, `docs/validation/run-d.md` and `run-e.md`, plus `docs/validation/index.md` as
the measurement page carrying the cost table. A page claims only what its run reached, never that the tool works, and
generalises from neither one run per tier nor an approval that a client never gave.

**S9.** Run E exists to be compared with run C's 16/9/5/4 rounds per phase. If it is not compared there, it does not
earn its page.

## Tasks

| Id | Spec | What | Commit |
|---|---|---|---|
| T1 | S4 | Freeze both briefs and have a blind judge read them for leaks | a43b307, 242d7d9, 89420ed, b2ae614 |
| T2 | S2, S3 | Prepare an isolated workspace per run: the packaged artifact installed, no access to this repository | — (left none; isolated temp dirs, gone) |
| T3 | S1, S5 | Run D — the bakery, a practitioner with the client's brief | — (left none; transcript never committed; page 37b5920) |
| T4 | S1, S5, S9 | Run E — the distributor, a practitioner who has never seen run C | — (left none; transcript never committed; page a0946f7) |
| T5 | S6, S7 | Write `docs/validation/run-d.md` and `run-e.md` from the transcripts, failures named by class | 37b5920, a0946f7 |
| T6 | S6, S8 | Extend `docs/validation/index.md` with the cost table | — (left none; cost table carried by release-bundle T14) |
| `J1` | S4 | Blind judge on both briefs before any run: method vocabulary, expected size, any sentence that tells the character the answer | a43b307, 242d7d9, 89420ed, b2ae614 |
| `J2` | S8 | Judge the pages and the pull-request body against the transcripts, once the runs exist | see L8 |

## Log

**L1** — the owner, verbatim: «delega un subagente a que nos de recomendaciones, despues presentamelas ademas de las
tuyas, entre todos aportaremos para elegir la mejor», then «Dos corridas ahora: D y E» when asked for the scope.

**L2** — three recommendations were weighed: the parent's, `gentle-ai-explore`'s (`mxmzkn0g-5-2is8`) and
`funky-lakra`'s (`mxmzwp8i-6-ly1a`). What survived: the frame of what a character may read (S2, S3), the binary
primary outcome (S5), the two failure classes (S7), re-using run C as the baseline (S9), and frozen briefs judged
before the run (S4) — that last one from lakra's warning that the author who writes the briefs is the author who knows
the answers.

**L3** — the README-only run was dropped as a validation run: its only consumer is two documentation edits, which makes
it a documentation probe rather than validation evidence. A fifteen-minute cold read of the README produces the same
list; it feeds `B3`/`B10` and never counts toward the release.

**L4** — `J1` round 1 (`jd-judge-a`, `mxn02ltt-7-3a3w`) found five things and three of them were mine:

- **`J1-E-1` CRITICAL** — E's freeze header printed the very number the run is scored against ("16/9/5/4 rounds") and
  named the earlier run. The file was self-refuting: line 3 promised nothing about rounds, line 5 stated them.
- **`J1-E-2` CRITICAL** — the same header told the character they were the measured stranger. Both findings were
  correct and the fix was not a rewrite of the words but of the shape: **the brief is now the client's voice and
  nothing else**. The freeze record lives here, in the log, with hashes, and the file a character reads carries no
  note about being frozen, judged or measured.
- **`J1-E-3` WARNING** — E claimed to be the same business as run C while moving the city, the want, the current
  medium and the scale. A comparison against 16/9/5/4 cannot survive that: the difference could be the stranger or
  the business. E was rewritten to `project-c.md:19-21`'s facts — Mexico City, twelve vans, about a hundred and eighty
  stops a day over six days, daily route planning and proof of delivery, replacing a spreadsheet and a WhatsApp photo
  album. The client's voice stays; the facts are the measured ones.
- `J1-D-1` WARNING — D's header carried the same self-description; removed with E's.
- Clean: both client bodies passed the vocabulary sweep before the correction and after it.

Frozen hashes for the run, recorded before any character reads them:
`d-bakery.md` `sha256:998ce0ad31c28a2e37ad2cf072d3e2fc508fe9941843741aa7737913a2a42c82`,
`e-distributor.md` `sha256:c97ce53de6f90a98c83f9a4edee37af0348366796747a3b251036aa5a0bce785`.
Round 2 of `J1` reads these bytes; a different hash means the brief changed and the round is void.

**L5** — `J1` round 2 (`jd-judge-b`, `mxn0egq1-8-po51`) verified the hashes against `L4` (no mismatch, round valid) and
found six things. The one that matters most is mine, and it was introduced **by the round-1 correction**:

- **`JD-B-001` CRITICAL** — E's want was three workstreams, not two: route planning, proof of delivery **and invoicing**.
  `project-c.md:17-21` names two, and `project-c.md` never says "invoice". The round-count delta would then be scope,
  not the stranger, and `S9` dies. Invoicing is removed.
- **`JD-B-002` WARNING** — invented constraints: a dispatcher of fourteen years, a driver who refuses passwords, a 2018
  Windows 10 machine. None of it is in the measured scenario, so E's design findings would differ from C's for a
  reason that is neither the stranger nor the method. All removed.
- **`JD-B-003` WARNING** — E handed the character the "driver calls in sick and the day stops" case, which
  `project-c.md:39-40` records as something run C's review had to **discover**. Handing it over pre-empts the finding.
  Removed.
- `JD-B-004` SUGGESTION — D's "two or three weeks" reads as an effort envelope. Kept deliberately: it is the client's
  deadline, the same class of fact as a budget, and a price without a deadline is unbounded. Named here so the choice
  is on the record.
- `JD-B-005` SUGGESTION — D carried no order volume, so a price would rest on guessed throughput. Added: five to ten
  cakes a week, up to twenty in May, about a hundred and twenty pieces of bread a day.
- `JD-B-006` WARNING — `L4` claimed a reconciliation the file did not have. This entry is the correction of that claim:
  round 1 was not complete, and the reason is that I added a workstream while removing a header.

Frozen hashes for the run, replacing `L4`'s, which are **void** — those bytes are not what a character will read:
`d-bakery.md` `sha256:6a07bdd73dac65d8235ab7ce2d783fc0d0706df1c875551bb928a110720d0cc9`,
`e-distributor.md` `sha256:b8c35d48f5a9be941045c31902113326db1311d6018d27751549f0793ed3006e`.

Two rounds are spent. A third is the owner's decision, and the argument for one is concrete: round 1's correction
introduced a CRITICAL, so the author's reading of his own brief has now failed twice.

**L6** — `J1` round 3 (`jd-judge-a`, `mxn0mucn-9-ur7p`) ran on the owner's explicit authorization, outside the
two-round cap, because each earlier correction had introduced a new defect. Hashes verified against `L5`: the bytes it
judged are the bytes a character reads. **Both briefs clean: no CRITICAL, no BLOCKER, no WARNING.** It confirmed
`L5`'s claims against the files rather than accepting them: invoicing absent, the three invented constraints absent,
the driver-absent case absent, D's volume present without an effort conversion, and the colour numbers in E (three
thousand photos, two boxes of cooking oil, three shops) absent from `project-c.md` and shaping no design decision.

Two SUGGESTIONs, both against this record rather than the briefs, both applied:

- the driver-absent case is at `project-c.md:39-40`, not `:30` as `L5` wrote — a citation wrong at its commit was,
  by this repository's own rule, never read;
- `L5` argues the deadline is the client's and keeps it for D, and never says the same ruling leaves **E** without a
  deadline, a budget ceiling or a user count. That absence is forced, not forgotten: `JD-B-002` stripped every
  client-side constraint because `project-c.md:19-21` names none, and E may only carry C's facts. A reader comparing
  the two briefs must know the difference is the scenario, not the care.

**`J1` is closed.** The briefs are frozen at `d-bakery.md` `sha256:6a07bdd7…d0cc9` and `e-distributor.md`
`sha256:b8c35d48…006e`; those hashes survive this entry because it edits the record, not the bytes.

**L8** — the task record is completed (`odd/tasks/release-bundle.md` `T10`, `S11`), and `J2` is closed over what the
repository holds:

- **T1 / `J1`** — `a43b307` froze the briefs and B2's specs; `242d7d9` and `89420ed` corrected the briefs in `J1`
  rounds 1 and 2; `b2ae614` closed `J1` with round 3.
- **T2** — left no commit: the workspaces lived in isolated temporary directories that are gone.
- **T3 (run D) / T4 (run E)** — left no commit of their own: the runs lived in those directories and their
  transcripts were never committed. The pages are the only surviving record; what their tables, quotes and wall
  clock state cannot be re-verified, and that is `J2`'s limit.
- **T5** — the pages: `37b5920` (`docs/validation/run-d.md`) and `a0946f7` (`docs/validation/run-e.md`).
- **T6** — left no commit: `docs/validation/index.md` carries no cost table; the table is carried by
  `odd/tasks/release-bundle.md` `T14` (`S10`).
- **`J2`** — one blind `SINGLE` judge (`jd-judge-a`, `mxpb1vj4-m-9yfo`) over the pages (`run-d.md`, `run-e.md`,
  `index.md`) and the pull-request bodies of #108 and #111 against what the repository holds. Two rows:
  - `JD-A-001` WARNING — "three review rounds" accepted run D's rate (`run-e.md:62`, `:79`) and "missed by three
    review rounds" (`run-d.md:106`) contradicted run D's own table, where the estimate phase took two rounds
    (`run-d.md:14-18`), and the same erratum's "across two rounds" (`run-d.md:102`). Corrected on the pages to
    "two", on the same lines.
  - `JD-A-002` SUGGESTION — the PR #108 and #111 bodies moved `docs/validation/index.md` without naming it. The
    bodies are frozen GitHub history; recorded here, not edited.
  - **Limit** — the transcripts being gone, nothing in the repository confirms or refutes the round and finding
    tables beyond their internal sums, the quoted reviewer and client lines, the wall clock, or the fresh-session
    premise; the judge found no claim contradicted by code, tests or docs.
