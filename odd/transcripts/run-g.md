# Run G — the domain expert (law office), a small project through all four gates

Transcript of run G of the validation program (S13 and S14 of `odd/tasks/release-bundle.md`, task `T13`), written from
the run's command outputs, review results, the client's turns and the decisions. Every number below came from the run
itself; nothing is estimated here except the per-round summary labels.

## Run identity (S10)

| Field | Value |
|---|---|
| Brief | `odd/scenarios/g-law-office.md`, sha256 `2821f29f11adf850466fd921b72eefd3b56d831c7b31cd832db0204f2eee2357` (frozen in plan `L8`, copied as `client-message.md`, same hash) |
| Candidate package | `funky-forge` 0.3.1, `npm pack` from commit `f33e1e9` (main, includes T12), tarball `funky-forge-0.3.1.tgz` sha256 `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61` (byte-identical to run F's tarball: T12 changed only documentation and records, no packed file) |
| Prompt set | installed package skill: `skill/SKILL.md` sha256 `cb5e6bbae6f8535647e3caadc2048e1aa3daef7ec290adb7c4ce4a96854a4b9b`, plus `references/reviewers/{product,design,commercial}.md` per phase; the client's message and the client's turns below |
| Harness and model | Pi subagents (`funky-lakra`), fresh session per role and per review round; model `not recorded` |
| Isolation | workspace `C:\Users\cb147\AppData\Local\Temp\ff-runs\run-g\`: `src/` from `git archive f33e1e9`, `inst/` from `npm install funky-forge-0.3.1.tgz`, `proc/` the working project, `reviews/` the reviewer outputs; characters were instructed to read only the installed skill and the client's message, never the repository |
| Start / end (UTC) | workspace `2026-12-16T00:50:37Z`, transcript written `2026-12-16T02:06:30Z` |
| Client (simulated human, domain expert) | Ricardo Mendiola, lawyer, Mexico City (three lawyers and a paralegal, labour and family cases) |
| Human turns | six client turns, verbatim below (`human-turns.md` in the offline mirror) |

## Outcome

All four phases ended approved by Ricardo Mendiola on 2026-12-16: `problem` after one light review round,
`design` after two deep rounds, `estimate` after three deep rounds (the third authorized by the client in
`decisions.md`, the default cap being two), `proposal` after one light round. All four `funky-forge check <phase>
--json` exit `0` with no errors and no warnings. Final expected price **MXN 237,744** before IVA (range MXN 161,460
to 341,172; expected 338.7 h at 450 MXN/h base, 20% contingency, 30% margin, effective 702 MXN/h), year-one net cost
MXN 244,944 (expected price + 7,200 hosting) and all-in MXN 248,544 with the separate 3,600 MXN/year maintenance
allowance, against the client's hard 250,000 MXN net ceiling. The client restated the price in his own words before
approving (Turn 5 below).

### Reviews: 7 rounds, 42 findings, all fixed, 0 accepted risks

| Phase | Round | Depth / lens | Verdict | Findings (blocker / high / medium / low) | Disposition |
|---|---|---|---|---|---|
| problem | 1 | light / product | `PASS_WITH_RISKS` | 3 (0 / 0 / 2 / 1) | 3 fixed; approved |
| design | 1 | deep / design | `BLOCK` | 8 (0 / 1 / 6 / 1) | 8 fixed |
| design | 2 | deep / design | `PASS_WITH_RISKS` | 8 (0 / 1 / 6 / 1) | 8 fixed; approved, no third round |
| estimate | 1 | deep / commercial | `BLOCK` | 6 (0 / 2 / 2 / 2) | 2 highs needed client answers; all 6 fixed |
| estimate | 2 | deep / commercial | `BLOCK` | 7 (0 / 2 / 2 / 3) | 2 highs and 1 medium needed client answers; all 7 fixed |
| estimate | 3 | deep / commercial | `PASS_WITH_RISKS` | 7 (0 / 0 / 3 / 4) | 7 fixed; no blocker/high, phase stopped at convergence; approved |
| proposal | 1 | light / commercial | `PASS_WITH_RISKS` | 3 (0 / 0 / 2 / 1) | 3 fixed; approved |

Price movement across the estimate rounds: after estimate round 1 the expected price was MXN 227,214 at 323.7 h
(low 154,440 / high 327,132); client answers after round 2 added the terms but no hours; after estimate round 3 the
30-day bug-fix window and the month-3 re-check (15 h likely) were priced into the `qa` block, giving MXN 237,744 at
338.7 h (low 161,460 / high 341,172); unchanged through proposal.

### Findings by round (id and severity, from each review file)

**problem-r1** — 3 findings: F1 (medium), F2 (medium), F3 (low)

**design-r1** — 8 findings: F1 (high), F2 (medium), F3 (medium), F4 (medium), F5 (medium), F6 (medium), F7 (medium), F8 (low)

**design-r2** — 8 findings: R2-F1 (high), R2-F2 (medium), R2-F3 (medium), R2-F4 (medium), R2-F5 (medium), R2-F6 (medium), R2-F7 (medium), R2-F8 (low)

**estimate-r1** — 6 findings: F1 (high), F2 (high), F3 (medium), F4 (medium), F5 (low), F6 (low)

**estimate-r2** — 7 findings: R2-F1 (high), R2-F2 (high), R2-F3 (medium), R2-F4 (low), R2-F5 (low), R2-F6 (medium), R2-F7 (low)

**estimate-r3** — 7 findings: R3-F1 (medium), R3-F2 (medium), R3-F3 (medium), R3-F4 (low), R3-F5 (low), R3-F6 (low), R3-F7 (low)

**proposal-r1** — 3 findings: F1 (medium), F2 (medium), F3 (low)

### Round sessions

Reviewers (fresh, read-only, blind to the author's reasoning and to the repository; each wrote its result to
`reviews/<phase>-r<n>.md`): problem r1 `mxpf48k7-1e-5rpz`; design r1 `mxpfdcza-1h-wp13`, design r2
`mxpfm5bm-1j-k8nq`; estimate r1 `mxpg343z-1n-rmty`, estimate r2 `mxpghxjp-1q-9b78`, estimate r3
`mxpguvg5-1t-55ja`; proposal r1 `mxphb5y8-1w-7t33`.

Practitioner session `mxpezziu-1c-pihn` (continues `mxpf2pxa-1d-i7ds`, `mxpf69az-1f-vi3p`, `mxpf8ixt-1g-y1vu`,
`mxpfia59-1i-gzgn`, `mxpft6zy-1k-pcm2`, `mxpfyguq-1l-syie`, `mxpg1p0e-1m-zm77`, `mxpgbxkz-1o-1tq5`,
`mxpgfemh-1p-pu3l`, `mxpgo70q-1r-2mmo`, `mxpgsnxe-1s-jnkx`, `mxph1519-1u-mfkz`, `mxph7vyk-1v-sigr`,
`mxphh2kx-1x-hznb`, `mxphkaqa-1y-r4dw`).

### Final approved hashes and check results

| Phase | `check <phase> --json` exit | bodyHash = approved_hash |
|---|---|---|
| problem | 0 (`ok: true`, errors `[]`, warnings `[]`) | `sha256:f3551caeefd4bdf471742443315d4f0a3ced6c4a570c97eac84a5836785ff5a6` |
| design | 0 (`ok: true`, errors `[]`, warnings `[]`) | `sha256:7d2ecbec14f9c27c4d713af019f44bcfd77a21dc2ea6cefaa51b486d2158e512` |
| estimate | 0 (`ok: true`, errors `[]`, warnings `[]`) | `sha256:8a23d278f40fb8dc5463bb7aacda2ee63b451c5303056804ff5509acc8cfe259` |
| proposal | 0 (`ok: true`, errors `[]`, warnings `[]`) | `sha256:8cdc2bf491ffe65cdfb8a7d54f02996aa73285c6db031b19e084accdf3249613` |

## Commands issued and exit codes (practitioner, cwd `proc/`)

| Phase | Command | Exit | Observed |
|---|---|---|---|
| setup | `init --language en --proposal-language en --json` | 0 | six skeletons created |
| problem | `check problem --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `f1635b86…` |
| problem | `check problem --json` / `--strict` (after r1 gate) | 0 | `ok: true`, no errors, no warnings; bodyHash `f3551cae…` |
| problem | `approve problem --by "Ricardo Mendiola" --json` | 0 | `approved_hash: sha256:f3551cae…` |
| design | `check design --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `4711e137…` |
| design | `check design --json` / `--strict` (after r1 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `e0c4f79b…` |
| design | `check design --json` / `--strict` (after r2 gate) | 0 | `ok: true`, no errors, no warnings; bodyHash `7d2ecbec…` |
| design | `approve design --by "Ricardo Mendiola" --json` | 0 | `approved_hash: sha256:7d2ecbec…` |
| estimate | `calc --json` (before the rate) | 1 | `RATE_MISSING` (hourly_rate unknown) |
| estimate | `check estimate --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `59b81a65…` |
| estimate | `calc --write --json` (rate 450) | 0 | O 220 / M 314 / P 466, expected 323.7 h, expected MXN 227,214, range 154,440–327,132 |
| estimate | `check estimate --json` (after r1 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `3048ed20…` → later `509ebf62…` |
| estimate | `check estimate --json` (after r2 gate) | 1 | only `BLOCK_VERDICT`; bodyHash `65358109…` → `1131c807…` |
| estimate | `calc --write --json` (after r3 fixes) | 0 | O 230 / M 329 / P 486, expected 338.67 h, expected MXN 237,744, range 161,460–341,172 |
| estimate | `check estimate --json` / `--strict` (after r3 gate) | 0 | `ok: true`, no errors, no warnings; bodyHash `8a23d278…` |
| estimate | `approve estimate --by "Ricardo Mendiola" --json` | 0 | `approved_hash: sha256:8a23d278…` |
| proposal | `check proposal --json` / `--strict` (pre-gate) | 1 | only `GATE_REPORT_MISSING`; bodyHash `1c675aa2…` |
| proposal | `check proposal --json` / `--strict` (after r1 gate) | 0 | `ok: true`, no errors, no warnings; bodyHash `8cdc2bf4…` |
| proposal | `approve proposal --by "Ricardo Mendiola" --json` | 0 | `approved_hash: sha256:8cdc2bf4…` |
| final | `check <phase> --json` ×4 | 0 | all four `ok: true`, no errors, no warnings; hashes as in the table above |

## S10 cost record for this run

| Field | Value |
|---|---|
| Wall clock | total from workspace creation `2026-12-16T00:50:37Z` to transcript `2026-12-16T02:06:30Z`; per phase `not recorded` |
| Tokens in / out | **`not measured`** — the subagent harness reports no token counts to the parent; the runtime usage report would measure it |
| Money of the run | `not measured` (tokens not measured); the product price is not a run cost |
| Gate rounds and corrections | 7 review rounds; 42 findings, 42 fixed, 0 accepted risks |
| `check` failures by code | `GATE_REPORT_MISSING` (once per phase before its gate), `RATE_MISSING` (one `calc` before the rate), `BLOCK_VERDICT` (design r1; estimate r1, r2); no other code; warnings `[]` in every run |
| Rounds / findings sequence | problem [3]; design [8, 8]; estimate [6, 7, 7]; proposal [3] |
| Price movement across rounds | MXN 227,214 (323.7 h) after estimate r1 → MXN 237,744 (338.67 h) after estimate r3, +10,530 MXN (+15 h likely priced into qa) |
| Commands and exit codes | table above |
| Run identity | table above |

## Failures and observations, classed (B2 S7)

- **Human (author) errors:**
  - `assumptions.md` and `estimate.md` kept referring to "323.7 hours" as the estimate the client expected after round 3
    raised the expected effort to 338.7 h; the sentence was not updated when the qa block gained the 15 post-go-live
    hours (the numbers the price uses are the recomputed 338.7 h).
  - The proposal's client responsibilities included "answers to each of the four gated reviews within 2 business days"
    — a client obligation the client never stated; it is an invented client commitment in the offer, not caught by
    the light proposal review.
  - The TCO allowance of 600 MXN/month has no client source; it is the author's ballpark on record as an allowance
    (not a quote), and the ceiling fit depends on it (if 1,200 MXN/month it breaks at the expected price).
  - The first design had a public client-status page with no field whitelist (a confidentiality leak caught in design
    round 1) and a saved court deadline that would not surface as a next date (design round 2, high).
  - No command was misused; the only broken shell command was the parent's own (a heredoc with backticks executed a
    stray `funky-forge approve` in the repository root, which failed with `MISSING_ARTIFACT` and changed nothing).
- **Client decision:** the design cycle stopped at the two-round cap with the one round-2 high finding already fixed in
  the standing body; the client declined a third design round. The estimate used a third round, authorized in
  `decisions.md` because the two round-2 high findings were client questions.
- **Tool or method:** none that blocked the run. The default cap was reached in design and estimate; design
  stopped at the cap with `PASS_WITH_RISKS`, estimate needed the client's third-round authorization, proposal
  converged in one round. All findings on record were fixed in the standing body; no accepted risks were recorded.

## Client turns (verbatim, `human-turns.md` in the offline mirror)

# Run G — client turns (verbatim, as relayed to the practitioner)

## Turn 1 — 2026-12-16T00:53:07Z — Ricardo Mendiola answers the practitioner's 15 questions

1. Volume: about 70 to 90 open cases at any time. New cases: between 12 and 18 a month; closed roughly the same, maybe a bit fewer. Split: about two thirds labour, one third family.
2. Who does what: Marisol, the paralegal, opens the mail, receives the notifications that come to the office and the ones I print from the portal, and she is the one who writes the dates into the spreadsheet. Each lawyer also writes dates in their personal agenda: that is how we missed the hearing, the date was only in my colleague's agenda and no one else had it. Phone: Marisol answers, then passes it to the lawyer handling the case. Clients also call the lawyers directly on their mobiles.
3. Spreadsheet: case number, client name, court, next date, and a free-text notes column. Marisol updates it when she sees a notification, not always the same day. Sometimes a lawyer writes a date and Marisol never sees the paper.
4. Dates arrive as a cédula de notificación left at the office, as an acuerdo published in the tribunal's portal, by email from the court in a few family courts, or by phone from the client saying "they told me to come Thursday". Marisol checks the portal for each case once a day, around noon. A date gets written in three places at best: the paper, the spreadsheet, and the lawyer's notebook; often only two, or only the notebook. Apart from the missed hearing, this year we had three other date scares: one deadline to file a brief that we found a day before it expired, one hearing with the wrong room written down, and one client who was not told a hearing existed. Nobody keeps count of these. Also, I need the deadline dates counted the way the courts count them: in business days, not counting the day the notice is received, and Saturdays, Sundays and the official court holidays do not count. Today Marisol does that on her fingers with a printed calendar of the year.
5. Next step: for a case, the lawyer knows it from the notebook or his head. It is written in the spreadsheet only if it is a hearing or a due date Marisol caught; things like "call the client", "prepare the next brief", "check whether the opposing party answered" are not written anywhere.
6. Papers: an open case folder has between 40 and 150 sheets, sometimes more if it is a long labour case. The physical folder lives in a cupboard in the office with the others, by case number, and the newest papers are on Marisol's desk. When a client asks for a copy, Marisol looks for the folder, pulls the sheets, copies or photographs them and sends them by WhatsApp; it takes from half an hour to a day, sometimes two days if she is out at the tribunal.
7. Status: the client calls or writes on WhatsApp, the lawyer calls back or Marisol sends a photo of the spreadsheet row. A proper one-page status is maybe 20 minutes of work and we only do it when the client insists. Clients ask for status about twice a month each, more in family cases with alimony.
8. Hours and money: we do not record hours today. We bill hourly in some cases, between 1,500 and 2,500 Mexican pesos an hour, and fixed fees for others; the accountant invoices with a CFDI and we have no idea what each client owes until the accountant tells us at the end of the month. Payments: client transfers to the office account and Marisol writes "paid" on a stuck note in her drawer. We have never had a way to know who owes us how much and for how long.
9. Lost time: I would say between 8 and 10 hours a week between the three of us and Marisol looking for folders, papers and dates, plus 3 or 4 hours on status messages. A reasonable value for that time is 350 Mexican pesos an hour on average (the paralegal costs less, the lawyers bill more).
10. Success in numbers: zero missed court dates in a year; any paper of an open case found in under one minute; a client status sent in under 5 minutes; hours recorded per case from the first day. I would call it a success if that holds for 6 months after we start using it, and I wait no more than 3 months to have it working. And I want to see what we owe and what we are owed at least per client, without asking the accountant.
11. Deadline and budget: I want it working in 3 months from the start. For year one, all in, I have 250,000 Mexican pesos in mind, not more, excluding the tablets or laptop we already have (we work from our phones and computers). If it costs less, better.
12. Rules and privacy: everything about a client's case is confidential (professional secrecy of a lawyer). We must keep a client's file for 5 years after the case closes (the statute of limitations for fees and claims runs 5 years); for family cases we keep alimony settlements longer. Client names and papers are in the confidentiality domain, so the tool must keep a record of who saw each paper and who wrote what; the data protection law requires a privacy notice (aviso de privacidad) for clients whose data is stored; the interface and the status page we send must be in Spanish, even though you and I are talking in English; the servers can be anywhere as long as the privacy notice says where; no client should need an account or log in — the page we send is read-only.
13. Devices and access: two iPhones and one Android (my colleague has an Android), plus the office's desktop computer where Marisol works. The lawyers look from their personal phones between hearings. Send the client status as a link by WhatsApp; some clients prefer a PDF, so let both be possible. Clients never log in.
14. What not to include: no automatic WhatsApp messages to clients or to anyone else — I send them; no invoicing or accounting (our accountant does CFDI); no digitizing old closed files (nine years of cardboard — out of the question for now); no reminders to tribunals; no calendar sync in the first version; no legal advice or drafting. Include: the client status page, the timeline of next steps, the papers per case with search by name, and the hours and payments per client.
15. Name: no name. Call it what you like in the documents.


## Turn 2 — 2026-12-16T01:20:28Z — Ricardo Mendiola answers the practitioner's rate questions

1. Hourly rate: 450 Mexican pesos per hour.
2. Basis: that is the rate I have agreed with the developer who will do the work, a referral from my accountant: 72,000 Mexican pesos for 160 hours of work, which is 450 pesos per hour. It is before taxes; IVA (16%) comes on the invoice and is not part of the hours-times-rate arithmetic. That is the number I am willing to pay and will not go above for this first year.


## Turn 3 — 2026-12-16T01:31:05Z — Ricardo Mendiola answers the estimate budget/rate questions

1. What the 250,000 covers: the 250,000 Mexican pesos all in, for the first year, includes the hosting and backups; and about IVA: we invoice our clients with IVA and our accountant credits the IVA we pay, so IVA is not a real cost to the office, only cash that goes out and comes back. If the price before taxes plus 12 months of hosting is under 250,000, it fits what I can spend. I will not go above 250,000 net cost in the year. Show me the invoice with IVA separately, as the accountant wants.
2. The 450 is the base rate, not a ceiling: 450 per hour is the base rate I agreed with the developer before anything you add on top for contingency and margin; I will pay the loaded price as long as the year's net cost stays inside the 250,000.
3. The 160 hours: 160 hours was only the arithmetic behind the 72,000; I have no idea how many hours the work takes, that is why you estimate it. I expect the 323.7 hours the estimate says, not 160.


## Turn 4 — 2026-12-16T01:41:23Z — Ricardo Mendiola answers the estimate capture, ceiling and after-go-live questions, and decides on the third review round

1. Open cases at launch: the 70–90 open cases must be visible from the first day, but I will not pay extra developer hours for them: Marisol and the lawyers will enter the case rows by hand in the same forms and photograph the papers of each open case themselves over the first four weeks (their time, not the developer's). So the estimate excludes any scanning, typing or bulk-import tool for existing cases and states that Marisol and the lawyers do it; say in the estimate that the success metric of a paper found in under a minute counts all papers of open cases uploaded, existing ones included, measured from 30 days after go-live so the upload can be finished.
2. Above the ceiling: the 250,000 Mexican pesos net is a hard cap. If the work runs toward the pessimistic hours and would pass 242,800 before taxes plus hosting, you stop and tell me what can be cut to stay inside; I choose what to drop. I will not pay above 250,000 in the year, and only a written change I approve beforehand could change that.
3. After go-live: 30 days of bug fixes after go-live are included in the price (things that do not work as the brief says). The month-3 performance re-check is included in the project price. The yearly restore drill and the monthly backup size review become a yearly maintenance allowance billed separately: 8 hours a year at 450 per hour = 3,600 pesos a year, shown separately and outside the 250,000.
4. Round decision: I authorize a third review round for the estimate after these answers are written into it, because the two high findings were questions only I could answer and the fixes need one fresh read. Record this third-round authorization in decisions.md with this reason.

## Turn 5 — 2026-12-16T02:02:34Z — Ricardo Mendiola restates the price and approves the proposal

«What I understand I am buying and why the price is what it is: the work is 338.7 hours expected (at the likely case 329 hours), at the base rate I agreed of 450 pesos an hour, and on top of that 20% for contingency and 30% margin, which makes 702 pesos an hour loaded, and that gives 237,744 pesos before IVA — that is the expected price. Low case 161,460, high case 341,172. On top: hosting and backups 600 pesos a month, 7,200 a year paid to the providers; and the yearly maintenance allowance of 8 hours at 450, 3,600 pesos a year, outside the ceiling. So year one all-in expected is 248,544 pesos, which fits under my 250,000 ceiling with 1,456 to spare; the net cost without the maintenance allowance is 244,944. IVA is separate on the invoice (38,039.04 at the expected price) and my accountant credits it. If the work goes to the high end, 486 hours, you stop before passing 242,800 before tax plus hosting because my 250,000 is a hard cap; you bring me the cuts listed in the proposal — the audit log filter screen, the plain single-page PDF, the combined admin form — or the reduced-scope option of 324.7 hours at 227,916 before tax, 238,716 all in, and I choose what to drop. The bug fixes for 30 days after go-live and the month-3 check are inside the price. That is why the price is what it is, and I approve the proposal for phase 4 as it stands. Go ahead.»



## Turn 6 — 2026-12-16 (relayed during estimate round 3; exact minute not recorded) — Ricardo Mendiola clarifies the metric window

«Do not amend the brief. Keep its wording: the success metric is measured over the 6 months after the office starts using the tool. The first four weeks are when Marisol and the lawyers upload the papers of the old open cases; the metric counts all papers of open cases uploaded, existing ones included, from the start of those 6 months. Remove “measured from 30 days after go-live”.»

## Decisions recorded in the run (`proc/.funky-forge/decisions.md`, verbatim)

```markdown
# Decisions — <project name>

Append-only. One entry per decision, newest last. Never rewrite or delete an entry.

<!-- Entry format:

## YYYY-MM-DD - Phase <n> - <short title>
- Decision: <what was decided>
- Rationale: <why>
- Alternatives considered: <what lost and why>
- Accepted risks: <finding ids and reasons, or "none">
- Approved by: <human>

Accepted risks are also recorded machine-readably in the gate report's accepted_risks list.
-->

## 2026-12-16 - Phase 1 - Brief approved
- Decision: Approved the problem brief as the description of the problem for phase 1.
- Rationale: Client Ricardo Mendiola approved after the product review (round 1, PASS_WITH_RISKS, three findings fixed in the standing body).
- Alternatives considered: none.
- Accepted risks: none.
- Approved by: Ricardo Mendiola

## 2026-12-16 - Phase 2 - Design approved
- Decision: Approved the design for phase 2 as it stands, with no third review round.
- Rationale: Round 2 review returned PASS_WITH_RISKS with the single high finding (unlinked deadline next-date/late) already fixed in the standing body; check design passes at both default and strict; the two-round cap was reached and the client chose not to pay for a third round.
- Alternatives considered: third review round (declined by client).
- Accepted risks: none needed; all round 1 and round 2 findings fixed in the standing body.
- Approved by: Ricardo Mendiola

## 2026-12-16 - Phase 3 - Estimate client decisions after round 2
- Decision: Open cases at launch: the 70-90 open cases must be visible from day one, entered by hand by Marisol and the lawyers in the same forms, with their papers photographed by the office over the first four weeks at office time; no developer hours or scanning/typing/bulk-import tool for existing cases; the under-a-minute paper metric counts all uploaded open-case papers including existing ones, measured from 30 days after go-live. Hard ceiling: 250,000 MXN net is a hard cap; if work would pass 242,800 MXN pre-tax plus hosting the work stops, the developer reports what can be cut and Ricardo chooses what to drop; no payment above 250,000 MXN in the year without a written change approved beforehand. After go-live: 30 days of bug fixes and the month-3 performance re-check are included in the project price; the yearly restore drill and monthly backup size review are a yearly maintenance allowance billed separately at 8 h/year x 450 MXN/h = 3,600 MXN/year, shown separately and outside the 250,000 MXN ceiling.
- Rationale: Client answers of 2026-12-16 to the estimate review's open questions on open-case capture, the above-ceiling rule and the support term.
- Alternatives considered: developer seeding/bulk capture for existing cases (declined by client); ceiling as a soft reference or excess as post-hoc change (declined); including yearly maintenance in the project price (declined, billed separately).
- Accepted risks: none.
- Approved by: Ricardo Mendiola

## 2026-12-16 - Phase 3 - Third estimate review round authorized
- Decision: Authorized a third review round for the estimate after the client's answers to the phase-3 questions are written into estimate.md.
- Rationale: the two high findings (R2-F1, R2-F2) were questions only the client could answer, and the fixes need one fresh read; the estimate phase is at the default two-round cap, so a third round is the human's decision.
- Alternatives considered: approving without a third read; stopping after round 2 with the open findings closed by the client's answers.
- Accepted risks: none.
- Approved by: Ricardo Mendiola

## 2026-12-16 - Phase 3 - Estimate approved
- Decision: Approved the estimate for phase 3 as it stands.
- Rationale: Client Ricardo Mendiola approved after round 3 returned PASS_WITH_RISKS with no blocker or high findings and all findings fixed in the standing body; check estimate passes at default and strict.
- Alternatives considered: none.
- Accepted risks: none.
- Approved by: Ricardo Mendiola

## 2026-12-16 - Phase 4 - Proposal approved
- Decision: Approved the proposal for phase 4 as it stands.
- Rationale: Client Ricardo Mendiola approved after the commercial review round 1 returned PASS_WITH_RISKS with no blocker or high finding and the three findings fixed in the standing body; check proposal passes at default and strict.
- Alternatives considered: none.
- Accepted risks: none.
- Approved by: Ricardo Mendiola

```
