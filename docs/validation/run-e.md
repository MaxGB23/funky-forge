# Run E — the distributor, blocked where the method says it must block

A simulated run, same instrument as run D: a character took a client's message and a freelance developer worked the
phases through `funky-forge`, every review coming from a fresh session that had never seen the author's reasoning. The
business is the one validation run C measured — twelve vans in Mexico City, about 180 stops a day over six days, route
planning and proof of delivery replacing a spreadsheet and a WhatsApp photo album — written again in the client's voice
from `project-c.md:19-21`'s facts and nothing else, so the comparison with that run is a comparison of the stranger,
not of the scenario.

**This run does not end in a price.** It ends in the place the method names and nobody visits: `RATE_MISSING`.

## What the run cost

| Phase | Review rounds | Findings | Verdicts |
|---|---|---|---|
| problem | 1 | 4 (1 high, 1 medium, 2 low) | `PASS_WITH_RISKS`, depth **deep** |
| design | 2 | 12 (3 high, 4 medium, 5 low) | `PASS_WITH_RISKS` → `PASS_WITH_RISKS` |
| estimate | — | written, **not approvable** | `RATE_MISSING` |

Phase 1 escalated to **deep** on the brief's own volume — about 56,000 stops a year — where run D's bakery ran light.
Same method, same instrument; a bigger business bought a sharper reading.

## What the reviews found

- **A requirement the client never made.** The brief had hardened *"routes planned the night before"* into
  *"zero manual re-typing of stop lists"*, resting on a planning record the client never described. The client's own
  bar was *"without somebody typing them into a spreadsheet at nine at night"*; his only such record is the
  spreadsheet itself.
- **A monthly bill nobody recorded.** The design committed him to hosting, a database and photo storage, deferred the
  price, and called the integrations "none — no third-party service": the hosting and storage providers are exactly the
  third parties he would pay every month, for a business whose current workflow costs nothing recurring and whose
  client asks for *"a number that holds up when he asks why"*.
- **One copy of the archive.** About 56,160 proof images a year, roughly 110 GB at the twelve-month floor, on one host,
  with no size stated and no off-host copy. The revision added nightly off-site copies and a restore rehearsed before
  the first delivery day.
- **Authorization without authentication.** Roles "enforced server-side on every request" and proofs recording
  `captured_by`, while the Driver entity had no credential, no session, no enrollment and no reset. Drivers who refuse
  passwords were never in the brief — that detail was the orchestrator's error, corrected below — but twelve drivers
  with no way to sign in was in the design.
- **The same evening, twice.** The design removed the spreadsheet ritual at nine at night and added two new ones to the
  same person: recording every stop by hand, and reviewing unsynced proofs every evening. No artifact told the client.
- **Optional scope priced nowhere.** Four deletion mechanisms — expiry view, per-shop hold, export, monthly run — built
  against a retention window the client had not confirmed, and mapping to no must-have.

## Where it stopped, and why that is the finding

`funky-forge check estimate` answers with two errors: `GATE_REPORT_MISSING` — the reviewer's round, never written — and
**`RATE_MISSING`: `hourly_rate` in `assumptions.md` must be a number greater than zero.**

The practitioner did not invent one. It produced what it could:

> **expected price = 261.56 × R**, range 165.36 R to 405.60 R, over **167.67 expected hours** (Discovery 17.00,
> Backend 62.67, UI 37.33, Integrations 12.67, QA 25.33, Management 12.67), where 1.56 = (1 + 0.20) × (1 + 0.30).

The rule it followed is written down: `skill/references/revision.md:175` — **"No rate research: `hourly_rate` stays
`unknown`, the estimate cannot be approved"**. With no network the research cannot happen; the client is a character who
sent a message and went back to work; and inventing a rate would be the one thing the tool exists to prevent.

## What that says about run D

**Run D decided a rate.** Its practitioner wrote MXN 300/h with the argument that no market data existed and citing one
would be an invented claim — and **three review rounds accepted it**, the commercial one praising the honesty. Read
against `revision.md:175`, that estimate was not the method working; it was a documented rule broken by the author and
missed by the reviewers, in the one number that makes a price exist.

Two runs of the same instrument on two clients produced opposite behaviour on the same field. **Run E is the one that
obeyed the rule, and run D is the one that shipped a number.** That is the hole this run was built to find: the method's
own rule for "no rate source" is *cannot be approved*, which for a junior developer who prices by feel is the same as
*prices nothing*. The tool promises a price a person can defend, and its documented behaviour without a market reference
is to refuse to produce one.

## Not verified

- **Her laptop, her budget, her answer** — none of them exist in this run beyond the message.
- **The twelve-times branch** — if "about a hundred and eighty stops a day" means per van rather than the fleet, every
  volume, every storage figure and both monthly bills are twelve times larger. The brief records both readings.
- **The monthly bill in money** — the bytes are sized; the per-GB rental rate is a market fact nobody supplied, and the
  estimate cannot produce it either.
- **Run D's compliance** — its rate was never checked against `revision.md:175` by any of its three review rounds; this
  page is where that is recorded.
- **Token and money cost** of the run itself: `not measured`.

## Two errors of the orchestrator, recorded

1. **The dispatch to the design reviewer attributed facts to the client that `client-message.md` does not contain** —
   per-truck pricing, a dispatcher of fourteen years, a driver who refuses passwords, a 2018 Windows machine. They came
   from an earlier draft of the brief that J1 round 2 had removed as invented. The reviewer checked, refused to rely on
   any of them, and built its three high findings from the design's own text and the client's real numbers. A reviewer
   that did not verify would have cited four sentences nobody said.
2. **`assumptions.md` is an input in the skill's list and a written artifact in practice** — the same divergence both
   runs hit and both resolved the same way.

## Addendum — the re-run under the recorded rate decision (2026-12-15)

The distributor brief was re-run offline on the candidate package built from commit `624c9b8` (the rate rule of
S3), with a fresh practitioner and fresh review sessions; the transcript is `odd/transcripts/run-e-rerun.md`. What
changed from the run above: when `RATE_MISSING` appeared, the skill asked the human for the rate and its basis; the
human decided **MXN 375/h** (`hourly_rate_source: user-provided`, basis a target income of MXN 45,000 over about
120 billable hours) and recorded it in `assumptions.md` under `## Rate basis`. Then `calc --write` priced the
project — **MXN 170,430 expected, range MXN 107,640 – MXN 255,060**, 291.3 expected hours — and `check estimate`
exited `0` with its gate report; the fresh commercial reviewer raised no finding against the rate in either of its
two rounds. The run ended with an approved proposal whose price the client can restate as four milestone lines.

### What the re-run took (S10 fields)

| Field | Value |
|---|---|
| Wall clock | ~50 minutes total for the restarted run; per phase `not recorded` |
| Tokens in / out | `not measured` — the subagent harness reports none; the runtime usage report would measure it |
| Money | `not measured` (tokens not measured); the price at the declared rate is MXN 170,430 expected |
| Review rounds | problem 1; design 2; estimate 2; proposal 3 — 8 rounds, 50 findings, 49 fixed, 1 accepted risk (`R2-F2`) |
| `check` failures by code | `GATE_REPORT_MISSING`, `RATE_MISSING`, `BLOCK_VERDICT`; warnings none |
| Commands and exit codes | in the transcript |
| Run identity | brief `b8c35d48f5a9be941045c31902113326db1311d6018d27751549f0793ed3006e`; `funky-forge` 0.3.1, tarball `abfc1d2ed4cead7848764fc06517544064fc20659a2c5c747e3fe0e658effe3c` from commit `624c9b8151955cd9d0de1069c93ee53af785c49e`; skill `cb5e6bbae6f8535647e3caadc2048e1aa3daef7ec290adb7c4ce4a96854a4b9b`; Pi subagents (`funky-lakra`), model `not recorded` |

A first attempt the same day was lost when the session temp directory was removed on a network reconnect; its
artifacts were not kept and no artifact, hash or count from it is used. The run recorded here is the restarted one.
