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
(`src/lib/gate.js:120`), every earlier round's `accepted_risks` id is re-resolved (`:126-134`), and every
`blocker`/`high` of any round needs an acceptance under `PASS_WITH_RISKS` (`:144-146`). So an acceptance the
human signed for an older body keeps satisfying the new one. This change does not fix that, and it must not be
read as if it did: per-round binding is row `B11` of `odd/backlog.md`, with an owner.

**S2.** `check <phase>` compares the fingerprint to the artifact's body hash and refuses a **mismatch** with
`GATE_REPORT_STALE`, naming both hashes. The comparison runs **after** the verdict and acceptance checks, so a
`BLOCK` report still reads as a block with its findings, and `approve`'s `APPROVAL_GATE_FAILED.codes` keeps the
same order. `T1` asserts the order, not only the code.

**S3.** A report with **no** `artifact_hash` is a **warning**, `GATE_REPORT_UNBOUND`, not an error. The warning
says, in one line, that nothing ties the report to the body and where the value comes from; the two causes — a report
written before `0.3.0`, and a report whose author was never asked for one, which is the default state because no
command writes the key and no template ships a gate report — live in `docs/cli.md`, because a paragraph repeated once
per phase is the friction this release exists to remove.

**S3b.** A value that is **present but not** `sha256:<64 lowercase hex>` — empty, a number, a short hash — is an
**error**, `GATE_REPORT_MALFORMED`, quoting what the report carries. It arrived as `d8eadf1` after a reviewer found
that a numeric value fell into the warning branch, and it is blocking: `approve` cannot clear it. The gate still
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
| T1 | S1, S2, S3 | RED tests: a draft whose report names an older body fails with `GATE_REPORT_STALE` naming both hashes; a report with no key passes with `GATE_REPORT_UNBOUND`; a mangled value is `GATE_REPORT_MALFORMED`; a `BLOCK` report reports `BLOCK_VERDICT` first | done — `866165f` |
| T2 | S1, S2, S3 | The key and its three branches in `validateGateReport`; the comparison last in `evaluate`, after the verdict checks | done — `866165f`, corrected in `d8eadf1` |
| T3 | S4 | The approve case and the four pages; no code change expected | done — `37f8c4b`; no code change was needed, and the legacy-report test was replaced in `3b4a041` |
| T4 | S5, S6 | Eight documentation surfaces, `0.3.0`, and the test pinning the manual's captures to the manifest | done — `37f8c4b` |
| J1 | S1-S6 | Judgment: `PAIR`, two blind judges, `before-code` | done — rounds 1 and 2, cap spent, `L3` and `L4` |
| J2 | S1-S6 | Judgment: `PAIR` on the pull request's claims | done — round 1 refuted three of my claims (`L5`), round 2 returned zero rows |
| J3 | S1-S6 | Judgment: `SINGLE` closing audit | done — seven findings, all corrected in `L7` |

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

**L6** — Delivery. Branch `fix/gate-report-binding`, PR #86, merged as `6431ed4`; the `0.3.0` manifest, the skill
and the manual move together and a test pins the manual to them. The change also introduces `odd/backlog.md` with
rows `B1`-`B12`, which this record does not otherwise describe: it is a queue of undecided proposals, not part of
this feature.

**L7** — J3, the `SINGLE` closing audit, found seven things and one of them was about the delivery process itself: the
commit that closed this record was never pushed, so the merged branch's table read `—` for every row and its log
ended at `L5`. A record that says "done" while the delivery says otherwise is the failure this audit exists to
catch. The rest: `S3`'s warning named one cause when there are two — nothing writes `artifact_hash`, so the default
state of a **new** report is unbound, and the message called that "written before 0.3.0"; the third state
(`GATE_REPORT_MALFORMED`) shipped in `d8eadf1` without a spec and now has `S3b`; `S1b`'s citations drifted by the
24 lines this feature inserted and now point at the delivered tree; and the audit asked, in its own words, whether
part of issue #82 is still true — it is, for a report that omits the key, and the issue carries a comment saying so
rather than a silent closure.

**L8** — The rehearsal before the tag: a project created by the shipped `v0.2.0` binary, filled and given a gate report
in the shape that version documented, then validated by `0.3.0`. It passes in both, which is the answer the rehearsal
existed for — nothing breaks on upgrade. It also showed the cost: the warning measured 330 characters and prints
once per phase, so a four-phase project met four paragraphs about a state none of them caused. The message is now one
line and the explanation moved to `docs/cli.md`; the trade is that a reader who wants the why follows one link
instead of reading it four times.
