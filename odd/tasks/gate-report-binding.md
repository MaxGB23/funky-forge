# gate-report-binding — the review report carries the fingerprint of what it reviewed

Issue #82. Revision 2, after two blind judges (J1, `PAIR`, round 1) showed the first revision's `S3` and `S4`
inverted or unimplementable. What changed, and why, is in `L3`.

## Specs

**S1.** A gate report carries the fingerprint of the body its **latest round** reviewed: `artifact_hash`, of the
same shape as `approved_hash` (`sha256:<64 lowercase hex>`, `APPROVED_HASH`, `src/lib/artifact.js:11`). A phase has
exactly one report file (`src/lib/paths.js:50`) and its rounds accumulate inside it, so the frontmatter key can
only describe one body. It describes the one the newest round read. Earlier rounds' findings are history and are
never re-certified: the file's verdict governs the artifact as it stands.

**S2.** `check <phase>` compares that fingerprint to the artifact's body hash and refuses a mismatch with
`GATE_REPORT_STALE`, naming both hashes. It bites in `draft` — where a project lives while correcting — and in
`approved`. **Precedence matters**: the verdict and finding errors come first, so a `BLOCK` report still reads as
a block with its findings, not as a fingerprint problem.

**S3.** A report with no `artifact_hash` is refused with `GATE_REPORT_MALFORMED`, the family the other missing
gate-report keys already use (`src/lib/gate.js:69-70`, the `escalation_reason` precedent). The message says, in
words, that the report **predates the binding** and what to do: review again, then record `check --json`'s
`bodyHash` as it stood when the review ran. It never quotes a value to paste: a hash pasted after the fact would
attest a review that never happened, which is the defect this change exists to remove.

**S4.** `approve` needs **no code change**. It blocks every error whose code is not in `CLEARED_BY_APPROVAL`
(`src/commands/approve.js:20,43`), so a stale report blocks approval automatically and must **not** be added to
that set — the set is the exception list, not the blocking list. The change is documentary: `docs/method.md:27-29`
(which says "the two exceptions it exists to clear" and stays true), `docs/cli.md:99-101` and
`docs/artifacts.md:57-62` state that a report describing another body blocks and is not clearable by approval, and
the existing test "an approved artifact whose hash no longer matches is approvable" gains the case as a second
test, cited by title and never by line.

**S5.** The method says where the fingerprint comes from, when it changes, and what it proves. `check --json`
reports `bodyHash`; the report records the value the review saw; any later edit is a new round. **It certifies
correspondence, not diligence**: it proves the report describes this body, and it proves nothing about whether the
review was done well. A project that never runs the reviewer again is blocked, and the refusal says so. Surfaces:
`skill/SKILL.md:73-74`, `skill/references/revision.md` (read at every gate, `skill/SKILL.md:50`),
`skill/references/schemas/artifacts.md`, `docs/method.md`, `docs/artifacts.md`, and `docs/cli.md:68-69` (the
`bodyHash` sentence, which names `approve` only today) plus `docs/cli.md:80` (the Gateway code row).

**S6.** The break is versioned at the package, because gate reports carry neither `schema` nor `method_version`
(`skill/references/schemas/artifacts.md:62-72`): `0.3.0` in `package.json`, `skill/SKILL.md`'s frontmatter and the
three captures in `docs/cli.md`. A legacy report is indistinguishable from a wrong one, so the migration lives in
the refusal message S3 describes, not in a version field.

## Tasks

| ID | Specs | What | Commit |
|---|---|---|---|
| T1 | S1, S2, S3 | RED tests: a draft whose report names an older body fails with `GATE_REPORT_STALE`; a report with no key fails with `GATE_REPORT_MALFORMED` and its message names the migration; a matching report passes; a `BLOCK` report still reads as a block | — |
| T2 | S1, S2, S3 | The key and its validation in `validateGateReport`; the comparison where `evaluate` already computes the body hash | — |
| T3 | S4 | The existing approve test gains its second case (a stale report is **not** clearable), and the three pages say three states block and two are clearable. No code change expected; if a test needs one, that is a finding to record | — |
| T4 | S5, S6 | The seven documentation surfaces and the `0.3.0` bump | — |
| J1 | S1-S6 | Judgment: `PAIR`, two blind judges, `before-code`. Round 1 refuted revision 1; round 2 judges this revision before the first source write | — |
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
