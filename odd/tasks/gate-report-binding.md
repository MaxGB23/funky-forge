# gate-report-binding — the review report carries the fingerprint of what it reviewed

Issue #82. Revision 3, after two blind judges per round (`J1`, `PAIR`, rounds 1 and 2 — the cap of this family).
What each round refuted, and why the spec reads as it does, is in `L3` and `L4`.

## Specs

**S1.** A gate report carries the fingerprint of the body its **latest round** reviewed: `artifact_hash`, of the
same shape as `approved_hash` (`sha256:<64 lowercase hex>`, `APPROVED_HASH`, `src/lib/artifact.js:11`). One phase
has one report file (`src/lib/paths.js:50`) and its rounds accumulate inside it, so the frontmatter key can only
describe one body, and it describes the one the newest round read.

**S1b — the limit, stated rather than implied.** The fingerprint is the only round-scoped thing in the file. The
tool still enforces **every** round on every run: `findings` must equal the count of all headings
(`src/lib/gate.js:96`), every earlier round's `accepted_risks` id is re-resolved (`:103-107`), and every
`blocker`/`high` of any round needs an acceptance under `PASS_WITH_RISKS` (`:118-124`). So an acceptance the
human signed for an older body keeps satisfying the new one. This change does not fix that, and it must not be
read as if it did: per-round binding is row `B11` of `odd/backlog.md`, with an owner.

**S2.** `check <phase>` compares the fingerprint to the artifact's body hash and refuses a **mismatch** with
`GATE_REPORT_STALE`, naming both hashes. The comparison runs **after** the verdict and acceptance checks, so a
`BLOCK` report still reads as a block with its findings, and `approve`'s `APPROVAL_GATE_FAILED.codes` keeps the
same order. `T1` asserts the order, not only the code.

**S3.** A report with **no** `artifact_hash` is a **warning**, `GATE_REPORT_UNBOUND`, not an error. The gate still
passes: the tool cannot know what it cannot see, and an error would brick every project whose reports predate this
release, leaving hand-writing the key as the only route — the fabrication this change exists to prevent. The
warning names the field, says a report written before `0.3.0` does not carry it, says what to do at the next
review, and is never silent. The refusal that must not exist is the one that offers a hash to paste, because a
value pasted after the fact attests a review nobody ran.

**S4.** `approve` needs **no code change**. It blocks every error whose code is not in `CLEARED_BY_APPROVAL`
(`src/commands/approve.js:20,43`), and a warning blocks nothing. `GATE_REPORT_STALE` must **not** join that set —
the set is the exception list, not the blocking list. The change is documentary: `docs/cli.md:109` (the state row
"approvable: re-approving is the cure for `APPROVED_CONTENT_CHANGED`" becomes conditional on the report matching),
`docs/cli.md:99-101`, `docs/artifacts.md:57-62`, and `docs/method.md:27-29`, plus the existing test cited by title
gaining its second case.

**S5.** The method says where the fingerprint comes from, when it changes, and what it proves. `check --json`
reports `bodyHash`; the report records the value the review saw; any later edit is a new round. **It certifies
correspondence, not diligence**: it proves the report describes this body and nothing about the review's quality.
A project that never re-runs the reviewer keeps the warning and stays unbound. Surfaces: `skill/SKILL.md:73-74`,
`skill/references/revision.md` (read at every gate, `skill/SKILL.md:50`),
`skill/references/schemas/artifacts.md`, `docs/method.md`, `docs/artifacts.md`, `docs/cli.md:68-69`,
`docs/cli.md:80` and `docs/cli.md:109`.

**S6.** The break is versioned at the package, because gate reports carry neither `schema` nor `method_version`
(`skill/references/schemas/artifacts.md:62-72`): `0.3.0` in `package.json`, `skill/SKILL.md`'s frontmatter and the
three captures in `docs/cli.md`. A legacy report **is** distinguishable from a typo — by which code fires,
`GATE_REPORT_UNBOUND` versus `GATE_REPORT_STALE` — and the package version is what a user has, since a report
carries no version of its own; a per-report format marker is row `B12`. A test pins the three `docs/cli.md`
captures to `package.json`, so a pack cannot ship `0.3.0` while the manual prints `0.2.0`.

## Tasks

| ID | Specs | What | Commit |
|---|---|---|---|
| T1 | S1, S2, S3 | RED tests: a draft whose report names an older body fails with `GATE_REPORT_STALE` naming both hashes; a report with no key passes with `GATE_REPORT_UNBOUND`; a `BLOCK` report reports `BLOCK_VERDICT` **before** the fingerprint; a matching report is silent | — |
| T2 | S1, S2, S3 | The key and its warning in `validateGateReport`; the comparison after the verdict checks, where `evaluate` already computes the body hash | — |
| T3 | S4 | The existing approve test gains its second case (a warning does not block), and the four pages tell the truth about the third state. No code change expected; if a test needs one, that is a finding to record | — |
| T4 | S5, S6 | The eight documentation surfaces, the `0.3.0` bump, and the test that pins the three `docs/cli.md` captures to the manifest | — |
| J1 | S1-S6 | Judgment: `PAIR`, two blind judges, `before-code`. Rounds 1 and 2 spent — the cap of this family — so this row closes with the adjudication in `L3` and `L4` | — |
| J2 | S1-S6 | Judgment: `PAIR` on the pull request's claims | — |
| J3 | S1-S6 | Judgment: `SINGLE` closing audit when every `T*` row is done | — |

## Log

**L1** (owner, verbatim): «Mi idea es que funky forge sea una herramienta intuitiva de usar para cualquier tipo
de usuario, los agentes de IA leen la skill y saben cómo orientar al usuario. [...] Las huellas, hashes, etc,
ayudan mucho a defender algo y saber que no se ha modificado sin autorizacion o por error. [...] empieza con lo
de exigir la huella, con jueces, creo que la skill de funky judge tuvo cambios, leela»

**L2** — Written from the J1 findings recorded in `odd/tasks/gate-evidence.md` `L6`. The decision taken rather
than asked: the key is **required**, because optional binding protects nobody and a report without it is the
defect. The cost: every report written before this release must gain the line by being reviewed again.

**L3** — J1 round 1, `PAIR`, two blind judges (`jd-judge-a`, `jd-judge-b`), `before-code.md`, purpose `refute`.
**The mechanism held and my specs did not.** Both judges found the same three defects, and A found the two that
matter most:

- **`S4` was inverted.** `CLEARED_BY_APPROVAL` is the set approval *clears*, not the set that blocks. Adding
  `GATE_REPORT_STALE` to it would have made `approve` release exactly the report it was meant to stop. It needs no
  code change at all: the set already blocks everything it does not name. Both judges also proved `T3`'s RED test
  could not fail, since `approve` delegates to `evaluate`.
- **`S3` instructed fabricating the attestation.** Quoting the current hash invited pasting a value that
  post-dates the review, which is the defect itself. A second judge reached it independently. The message now
  says the report predates the binding and that a re-review is the only route.
- **The storage model beats the scalar.** A phase has one report file and many rounds; a frontmatter key can only
  describe one body, so `S1` now says which: the latest round's.
- Three citations were wrong in revision 1 (`gate.js:76`, `docs/method.md:31-36` for the exception enumeration,
  and a test cited by line). All three are now named by content, and the test by title.
- The coupling claim was overstated: the body hash does not cover dependency drift, which `evaluate` checks by
  status, never by hash. `S1` no longer claims to close the whole chain — it closes the report-to-artifact link.

**L4** — J1 round 2, `PAIR`, on revision 2. Both judges found the same critical again, and A found the one that
made this revision necessary:

- **`S1` promised semantics the tool does not have.** "Earlier rounds are history and are never re-certified" is
  false: `gate.js:96`, `:103-107` and `:118-124` re-enforce every round's findings and acceptances on every run,
  so an acceptance signed for an older body keeps satisfying the new one. Revision 3 states the limit instead of
  wishing it away, and per-round binding is backlog row `B11` with an owner.
- **The mandatory key created a dead end.** With `artifact_hash` required, every report predating the release fails
  `check`, therefore `approve`, forever; nothing writes that key; and the message was forbidden from naming a
  value to repair it. The only route left was hand-writing the hash without a review — the exact fabrication the
  change exists to prevent. Absence is now a **warning**, `GATE_REPORT_UNBOUND`: loud, non-blocking, and honest
  about not knowing what it cannot see. A mismatch stays an error, because there the tool *does* know.
- Two surfaces were missing (`docs/cli.md:109`, the state row that would contradict the new rule) and `S6`'s
  justification sentence was false: a legacy report is distinguishable from a typo by which code fires. The
  `0.3.0` bump was also unenforced — `tests/skill.test.js` pins `skill/SKILL.md` to the manifest, and nothing pinned
  the three `docs/cli.md` captures — so `T4` now carries that test.
- The cap is spent: two judged rounds per artifact in this family, and a third is the owner's decision. The
  findings a third round would have raised are rows `B11` and `B12`, not a third pass.

**L5** — J2, the round on the pull request's claims, refuted three statements I had written about my own change. One
was a backward claim of fact: the body said `approve` prints no warnings, and `src/commands/approve.js`'s report
loop renders every warning on the success path. Row `B13` of the backlog was built on that falsehood and is deleted
with the reason in its place; the test comment that repeated it is corrected. The other two: `--strict` promotes
`GATE_REPORT_UNBOUND` to an error, so "still passes" needed its qualifier, and `B11` promised an owner it did not
name. All three were mine, and all three were caught by a judge reading the branch instead of my summary of it.
