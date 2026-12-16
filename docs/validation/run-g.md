# Run G — the domain expert (law office), all four gates approved

A simulated run on the candidate package: a fresh developer session planned a four-person Mexico City law office's
project through `funky-forge`, with every review coming from a fresh session that never saw the author's reasoning.
The client, Ricardo Mendiola, is the domain expert: almost nothing about how the office and the courts work is
written down, so he contributed the facts (five client turns) rather than carrying the method. This is the small
project of the benchmark, and the first run under the two-round cap and the rate rule. The transcript is
`odd/transcripts/run-g.md`.

## Scenario and identity (S10)

| Field | Value |
|---|---|
| Brief | `odd/scenarios/g-law-office.md`, sha256 `2821f29f11adf850466fd921b72eefd3b56d831c7b31cd832db0204f2eee2357` (frozen and leak-judged before the run, plan L8) |
| Client (simulated human, domain expert) | Ricardo Mendiola, lawyer, Mexico City; three lawyers and a paralegal; labour and family cases |
| Package | `funky-forge` 0.3.1, tarball `funky-forge-0.3.1.tgz` sha256 `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61` from commit `f33e1e9` (main with T12; byte-identical to run F's tarball because T12 changed only docs and records) |
| Harness and model | Pi subagents (`funky-lakra`), fresh session per role and per review round; model `not recorded` |
| Isolation | workspace `C:\Users\cb147\AppData\Local\Temp\ff-runs\run-g\`, installed package and client message only; characters read nothing of this repository |
| Wall clock | ~76 minutes total (`00:50:37Z` to `02:06:30Z`); per phase `not recorded` |

## Outcome

All four phases were approved by Ricardo Mendiola on 2026-12-16 and all four `funky-forge check <phase> --json` exit
`0` with no errors or warnings.

| Phase | Rounds | Final verdict | Approved hash |
|---|---|---|---|
| problem | 1 | `PASS_WITH_RISKS` (light/product) | `sha256:f3551caeefd4bdf471742443315d4f0a3ced6c4a570c97eac84a5836785ff5a6` |
| design | 2 | `PASS_WITH_RISKS` (deep/design) | `sha256:7d2ecbec14f9c27c4d713af019f44bcfd77a21dc2ea6cefaa51b486d2158e512` |
| estimate | 3 | `PASS_WITH_RISKS` (deep/commercial) | `sha256:8a23d278f40fb8dc5463bb7aacda2ee63b451c5303056804ff5509acc8cfe259` |
| proposal | 1 | `PASS_WITH_RISKS` (light/commercial) | `sha256:8cdc2bf491ffe65cdfb8a7d54f02996aa73285c6db031b19e084accdf3249613` |

**Final price.** Expected MXN 237,744 before IVA (338.7 expected hours at MXN 450/h base, 20% contingency, 30%
margin, effective MXN 702/h); range MXN 161,460 to 341,172; 12-month hosting MXN 7,200; year-one net MXN 244,944;
separate yearly maintenance allowance MXN 3,600; all-in MXN 248,544 against the client's hard 250,000 MXN net
ceiling. Reduced-scope option MXN 227,916 pre-tax (324.7 h); optional assisted-intake line MXN 8,892 expected.

**B2 S5 primary outcome — YES.** Scored from the transcript by a reader who did not run the run: `jd-judge-b`, task
`mxphpbvz-1z-07m2` — all four phases approved (`odd/transcripts/run-g.md:22-25`, `:107`, `:249-255`) and the client's
own restatement gives the summable lines (`:189-191`).

## Review rounds and price movement (S10, S14)

Seven review rounds, 42 findings recorded, 42 fixed in the standing body, 0 accepted risks. The default cap of two
rounds per phase was reached in design and estimate; the client declined a third design round (the one round-2 high
finding was already fixed and `check design` passed) and authorized a third estimate round in `decisions.md` because
the two round-2 `high` findings were questions only the client could answer.

| Phase | Round | Verdict | Findings (blocker / high / medium / low) | Expected price after the round |
|---|---|---|---|---|
| problem | 1 | `PASS_WITH_RISKS` | 3 (0 / 0 / 2 / 1) | — |
| design | 1 | `BLOCK` | 8 (0 / 1 / 6 / 1) | — |
| design | 2 | `PASS_WITH_RISKS` | 8 (0 / 1 / 6 / 1) | — |
| estimate | 1 | `BLOCK` | 6 (0 / 2 / 2 / 2) | MXN 227,214 at 323.7 h (range 154,440–327,132) |
| estimate | 2 | `BLOCK` | 7 (0 / 2 / 2 / 3) | MXN 227,214 (client terms added, no hours) |
| estimate | 3 | `PASS_WITH_RISKS` | 7 (0 / 0 / 3 / 4) | MXN 237,744 at 338.67 h (range 161,460–341,172) |
| proposal | 1 | `PASS_WITH_RISKS` | 3 (0 / 0 / 2 / 1) | MXN 237,744 |

**Price movement across rounds.** One movement, +MXN 10,530 (+15 likely hours), after estimate round 3: the
reviewer's medium finding that the 30-day bug-fix window and the month-3 re-check were included in the price with no
hours in any block was fixed by pricing 12 h + 3 h into the `qa` block. Client answers after round 2 (existing open
cases captured by hand at office time; the hard ceiling; maintenance billed separately) changed the terms and the
ceiling arithmetic, not the price.

## S14 — the domain expert's measures

### Human-contributed facts and whether the estimate rests on them

The client contributed the facts recorded in `assumptions.md` (five turns: 15 answers in Turn 1, the rate and
its basis in Turn 2, the budget/IVA/base-rate clarification in Turn 3, the capture/ceiling/after-go-live decisions in
Turn 4, and the clarification that the brief's six-month metric window stands in the round-3 relay). The estimate
rests on them directly:

- the price arithmetic rests on the rate (MXN 450/h base agreed with the developer, 72,000 for 160 h, clarified as a
  base, not a ceiling, with 160 h as arithmetic only) — Turn 2 and Turn 3;
- the ceiling test rests on the 250,000 MXN year-one net ceiling including hosting, IVA credited, and the hard-cap
  stop rule — Turns 1, 3 and 4;
- the hours and design scope rest on the volume (70–90 open cases, 12–18 new a month, 40–150 sheets a case), the
  deadline rule (business days, official holidays), the five-year retention, confidentiality and privacy notice, the
  devices, the Spanish interface and the read-only client status — Turn 1;
- the ROI rests on the client's 11–14 lost hours a week at 350 MXN/h and the 1,500–2,500 MXN/h billed rates —
  Turn 1;
- the post-go-live terms rest on Turn 4 (bug-fix window and month-3 re-check included, yearly maintenance allowance
  billed separately, manual capture of the existing open cases over the first four weeks) — Turns 1 and 4.

### `not_verified` lists, entry by entry against the standing artifacts

Every list counted, with defects (an entry naming a fact an artifact already records) and the count per list:

| List | Entries | Defects | Where the defects were |
|---|---:|---:|---|
| `gates/1-problem.md` frontmatter | 4 | 1 | current cost is the client's estimate, no time records (`brief.md` already says so) |
| `gates/2-design.md` frontmatter | 6 | 2 | load/latency/storage/backup figures are design assertions (the design states them as targets); per-file size limit and photo volume (the design records 20 MB, 40–150 sheets, 20–40 GB) |
| `gates/3-estimate.md` frontmatter | 6 | 3 | whether the client gave the answers (the assumptions register records them); 450 MXN/h market defensibility (recorded as user-provided, no research); provider prices (the estimate records "no quotes yet" and the sizes) |
| `gates/4-proposal.md` frontmatter | 0 | 0 | — |
| this page's `Not verified` section | 7 | 0 | — |

The auditor was a fresh judge (`jd-judge-a`, task `mxphpbw1-20-rjka`) reading each entry against the standing
artifacts; the defect count is his, with the artifact and line for each. The counts are small and the defects share
one cause: a reviewer restates a limit the artifact already declares (for example "no time records exist").

### Can the human restate why the price is what it is?

Yes. Turn 5 (`odd/transcripts/run-g.md:191`) is Ricardo's restatement before approving: 338.7 expected hours at
MXN 450/h base plus 20% contingency and 30% margin → MXN 702/h effective → MXN 237,744 before IVA; low 161,460 and
high 341,172; hosting 600/month = 7,200/year; maintenance 8 h × 450 = 3,600/year; all-in 248,544 with 1,456 to
spare under the 250,000; IVA 38,039.04 credited; the hard cap and the named cuts (or the reduced-scope option at
227,916 pre-tax / 238,716 all-in) if the hours run high; bug fixes 30 days and the month-3 check inside the price.
The same judge checked every figure against the standing estimate: no mismatch (`jd-judge-a`,
`mxphpbw1-20-rjka`, Q4).

### Transcript provenance audit

- **Estimate assumptions traced.** The rate, the budget and ceiling, the volume, the lost time and value, the
  deadline rule, the retention and privacy rules, the devices and the post-go-live terms all trace to the brief or to
  a human turn; Turn 1 (the open answers) contains no method vocabulary. The method's own defaults are stated as such
  (20% contingency, 30% margin, one generalist implementer).
- **Agent-sourced items found (defects to report, not hidden).** The judge lists three kinds: (1) the proposal
  promises "answers to each of the four gated reviews within 2 business days" and a training contact, with "delays
  move the timeline day for day" — a client obligation the client never stated (not caught by the light proposal
  review); (2) the TCO allowance of 600 MXN/month has no client source — the author's ballpark, recorded as an
  allowance and not a quote, and the ceiling fit depends on it (at 1,200 MXN/month the expected all-in breaks the
  ceiling); (3) offer terms the author wrote (30/40/30 payment milestones, validity date, exclusions such as native
  apps and an email delivery service) and the open client decisions carried from the design. The 600 MXN allowance
  and the 2-business-day obligation are the two that break "every assumption traces to the brief or to a human turn";
  both are in the artifacts and were reviewed, and the client approved the proposal without objecting to either.
- **Unprompted method vocabulary.** The judge flagged 13 terms in Turns 2–5 (contingency and margin, success metric,
  pessimistic hours, third review round, high findings, decisions.md, low case, high case, high end, reduced-scope
  option, phase 4, proposal, hours-times-rate arithmetic). Each is an echo of the practitioner's own question or
  approval text that the turn answers; Turn 1, answered to open questions, has none. No leaked prior was found.

## Failures, classed (B2 S7)

- **Human (author) errors.** The proposal invented a client obligation (2-business-day review answers); the TCO
  allowance had no client source; `assumptions.md` and `estimate.md` kept a stale "323.7 hours" sentence after the
  qa block raised expected effort to 338.7 h; the first design had a public status page with no field whitelist (high,
  caught in design round 1) and a saved court deadline that would not surface as a next date (high, round 2). The
  parent's own shell heredoc with backticks once ran a stray `funky-forge approve` in the repository root; it failed
  with `MISSING_ARTIFACT` and changed nothing.
- **Client decision.** Design stopped at the two-round cap with the round-2 high fixed and `check` passing (no third
  round); the estimate's third round was authorized in `decisions.md` because the two high findings were client
  questions; the hard ceiling, the reduced-scope option and the separate maintenance allowance were the client's.
- **Tool or method.** None blocked the run. Two rounds were enough for problem (1) and proposal (1); design stopped at
  the cap on `PASS_WITH_RISKS`; estimate needed the client's third-round authorization. All 42 findings fixed, none
  accepted.

## Not verified

- Tokens in and out: `not measured`; the run's money: `not measured`; per-phase wall clock: `not recorded`.
- Whether the real client (not the simulated Ricardo) would give the same answers, or enter dates and hours
  consistently after go-live — the run establishes no adoption.
- Whether the MXN 450/h base rate and MXN 702/h loaded rate are defensible in the Mexico City market: no market
  research was done.
- Whether the 600 MXN/month hosting allowance covers real providers at the 150–200 GB steady state.
- Whether one office-maintained holiday list suits both labour tribunals and CDMX family courts, and whether any
  court's official non-working days differ from it.
- Whether the 338.7 bottom-up hours are realistic for one implementer: no time records, benchmark or pilot data back
  them.
- The reviewer outputs' full text is not in the repository; the transcript keeps each round's finding ids, severities
  and dispositions, and the review files stayed in the offline mirror.

## Sources

- Transcript: `odd/transcripts/run-g.md`.
- Brief: `odd/scenarios/g-law-office.md`.
