# gate-report-binding — the review report carries the fingerprint of what it reviewed

Issue #82. The last link in the chain of trust: the artifact is hash-bound when it is approved, and the report
that justifies the approval is bound to nothing.

## Specs

**S1.** A gate report carries the fingerprint of the body it reviewed: `artifact_hash`, of the same shape as
`approved_hash` (`sha256:<64 lowercase hex>`, `APPROVED_HASH` in `src/lib/artifact.js:11`).

**S2.** `check <phase>` compares that fingerprint to the artifact's body hash and refuses a mismatch with
`GATE_REPORT_STALE`, naming both hashes. It bites in `draft` — the state a project lives in while correcting —
and in `approved`, where `APPROVED_CONTENT_CHANGED` already catches the artifact itself.

**S3.** A report with no `artifact_hash` is refused with `GATE_REPORT_MALFORMED`, in the code family the other
missing gate-report keys already use (`escalation_reason`, `src/lib/gate.js:76`), and the message quotes the
artifact's current hash so the user pastes one line instead of hunting for it.

**S4.** `approve` gains a third blocking state: a report that describes another body cannot release the artifact.
`CLEARED_BY_APPROVAL` in `src/commands/approve.js` grows `GATE_REPORT_STALE`, and the three pages that enumerate
the exceptions (`docs/cli.md:99-101`, `docs/artifacts.md:57-62`, `docs/method.md:31-36`) say so in the same
commit, with `tests/approve.test.js:565`.

**S5.** The method says where the fingerprint comes from and when it changes: `check --json` reports `bodyHash`;
the report records that value; any later edit to the artifact is a new round, not a patched report. The sentence
lands in `skill/SKILL.md:73-74`, `skill/references/schemas/artifacts.md`, `docs/method.md` and `docs/artifacts.md`.

**S6.** The break is versioned: `0.3.0` in `package.json`, `skill/SKILL.md`'s frontmatter, and the three captures
in `docs/cli.md`, with the migration sentence where the user meets the refusal.

## Tasks

| ID | Specs | What | Commit |
|---|---|---|---|
| T1 | S1, S2, S3 | RED tests: a draft artifact whose report names an older body fails; a report with no key fails quoting the current hash; a matching report passes | — |
| T2 | S1, S2, S3 | The key, validated in `validateGateReport`; the comparison where `evaluate` already computes the body hash | — |
| T3 | S4 | RED test for `approve` refusing a stale report, then the third state and the three pages | — |
| T4 | S5, S6 | The five documentation surfaces and the version bump | — |
| J1 | S1-S6 | Judgment: `PAIR`, two blind judges on this plan before the first source write | — |
| J2 | S1-S6 | Judgment: `PAIR` on the pull request's claims | — |
| J3 | S1-S6 | Judgment: `SINGLE` closing audit when every `T*` row is done | — |

## Log

**L1** (owner, verbatim): «Mi idea es que funky forge sea una herramienta intuitiva de usar para cualquier tipo
de usuario, los agentes de IA leen la skill y saben cómo orientar al usuario. [...] Las huellas, hashes, etc,
ayudan mucho a defender algo y saber que no se ha modificado sin autorizacion o por error. [...] empieza con lo
de exigir la huella, con jueces, creo que la skill de funky judge tuvo cambios, leela»

**L2** — The plan is written from the J1 findings of the previous session, which are recorded in
`odd/tasks/gate-evidence.md` `L6` and are not repeated here. The one decision taken rather than asked: the key is
**required**, because optional binding protects nobody and a report without it is the defect. The cost is that
every gate report written before this release must gain a line, and `S3` makes the refusal say exactly which line
and with which value.
