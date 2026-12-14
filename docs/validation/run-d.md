# Run D — the bakery, through the CLI, with reviewers who never met the author

A simulated run: a character took a client's message, and a freelance developer planned the job through the four
phases with `funky-forge`. The difference from runs A, B and C is the one that matters: **every review came from a
fresh session that had never seen the author's reasoning** — the artifact, the client's message and the reviewer brief,
nothing else. A review of your own work finds less, and a run that cannot say which kind it got cannot say anything.

Scenario: a bakery in Acámbaro, Guanajuato. One shop, one owner, five to ten cakes to order a week. Her recorded fear
is the sentence the whole design had to answer: *"I write them in a notebook … sometimes I lose the notebook page, or I
write down '150' and I do not know if that was the deposit or the total."*

## What the run cost

| Phase | Review rounds | Findings | Verdicts | Approved at |
|---|---|---|---|---|
| problem | 1 | 3 (2 medium, 1 low) | `PASS_WITH_RISKS` | `sha256:ae4dd297…` |
| design | 2 | 12 (1 blocker, 3 high, 4 medium, 4 low) | `BLOCK` → `PASS_WITH_RISKS` | `sha256:15421d17…` |
| estimate | 2 | 14 (3 high, 8 medium, 3 low) | `BLOCK` → `PASS_WITH_RISKS` | `sha256:9c0a9cba…` |
| proposal | 2 | 12 (1 blocker, 2 high, 6 medium, 3 low) | `BLOCK` → `PASS_WITH_RISKS` | `sha256:5dd0031d…` |

**41 findings, 7 rounds, three phases that had to be rewritten once.** Run C recorded 16 / 9 / 5 / 4 rounds for the same
four phases; this run took 1 / 2 / 2 / 2, and the difference is not a cheaper method — it is that each round was a real
external read instead of a self-check, so a round ended when the reviewer stopped finding, not when the author stopped
looking.

Wall clock: 09:20:59 to 11:05:09 in one sitting, including the orchestration of seven fresh-session reviews. Token
counts: **not measured** — the runtime that ran the characters did not report them, and an estimate would be a number
that disagrees with its inputs.

## The price, and what it rests on

**MXN 19,211, once** — `calc` computed it from 42.83 expected hours at MXN 300/h with 15% contingency and 30% margin.
The range, 13,006 to 26,910, is presented to the client as the cost of everything going right against everything
tardando, and explicitly not as a menu: one number is what she is asked to accept.

The rate is a decision, not a market statistic, and the estimate says so: no market data exists in this engagement, and
citing one would be an invented claim. At her own 260–520 cake orders a year the price is **MXN 74 to 37 per order** —
the only sentence in the document she can weigh against the prices she already charges.

Monthly cost: **zero, forever**, with the mechanism stated rather than promised: no server, no provider, the program
lives on her laptop.

## What the reviews found that the author did not

- **The backup was a hope.** Round 1 of design: the only durable copy depended on her remembering a weekly button, and
  nothing had ever restored from it. *"An untested restore button is not a backup."* The design changed shape because of
  it — from a page in a browser to a small program that owns the file.
- **The loss came back through the software.** The whole record was one document saved as a unit, with two people
  recording; a second window silently overwrote the first — *"precisely the failure the brief exists to kill, arriving
  through the software instead of the notebook."*
- **The delivery had no trust gate.** An unsigned binary on an old Windows laptop is what SmartScreen and antivirus
  challenge, and the client has nobody to clear it. Round 2 of design found what the author, who had chosen the stack,
  had not looked at.
- **The estimate charged twice for the same risk**, and its contingency's own reason began with the argument against
  it. 20% went to 15%.
- **The proposal promised free work forever** — *"lo que no está en esta hoja, no se lo cobro"* — and forty lines later
  charged for what the sheet does not include.
- **The client-facing document was in the developer's vocabulary**: *"la pantalla 'Acerca de' de su navegador"*, *"una
  vista de mostrador"*, *"sembramos su lista de precios"*. Her second hurt — not knowing what to charge for a cake that
  takes two days — was implied to be solvable by the tool, which it is not.

## Failures, by the class the method names

**Defects of the tool** (did what the skill says, and it did something else), each reproducible in this run:

1. **A gate report cannot be both honest and accepted.** `skill/SKILL.md:75` asks for the `bodyHash` "as it stood when
   the review ran"; `src/lib/evaluate.js:66-77` errors when that hash is not the body's hash at `check` time. Every
   correction moves the body, so the two cannot be the same number. Filed as **#106**; every gate report in this run
   resolved it the same way — bind to the standing hash, disclose the reviewed one in `not_verified`.
2. **`accepted_risks` is demanded for resolved high findings.** Under `PASS_WITH_RISKS` the schema requires an
   acceptance entry per high finding even when the finding was fixed in the body. The record then contains consents
   nobody gave; this run wrote *"resolved, not accepted"* in each.
3. **The finding-heading contract refused the first estimate report.** `approve` failed with
   `APPROVAL_GATE_FAILED` until headings read `R2-F1` rather than `R2-1`. The gate holding when the author is wrong is
   correct behaviour; that the message does not say which contract it enforced is not.

**Human errors** (the method documented it; the author did otherwise): a malformed edit call and a retried replacement
that missed by a line wrap, and one design edit that replaced a neighbouring decision instead of adding beside it —
caught by re-reading the replacement text and proven with a four-way `grep -c`, which is the step `#80` added.

## Not verified

- **Her laptop, browser and Windows version.** Nobody has seen them; the proposal says so and makes the checks a step
  that happens before any money moves.
- **Whether MXN 19,211 is payable for her shop.** No budget figure exists in her message, and the price is a decision
  her books make, not the artifact's.
- **Whether the fare cap of MXN 150 per visit covers a real trip to Acámbaro** — a stated cap, not a measured fare.
- **Token and money cost of the run itself.** The runtime did not report them; `B14` exists to change that.
- **Whether this is repeatable.** One run is an anecdote with a method behind it. Run E, on the distributor that run C
  measured, is where the comparison starts.

## What a reader should take from it

A junior developer who had never priced a bakery reached **one number, with its bounds, its per-order equivalent, and
every cost named with its cap** — and did it by being told, seven times, by a stranger, what he had promised without
meaning to. That is what the tool is for. The price is defendable because everything behind it survived being read by
someone who did not write it.

## Erratum — the rate, read against the rule

The estimate in this run decided MXN 300/h because no market data existed and citing one would be an invented claim. The
commercial reviewer called that honest and accepted it across two rounds.

Run E, given the same situation, refused to decide and stopped at `RATE_MISSING`. Its reviewer had the rule that settles
it — `skill/references/revision.md:175`: **"No rate research: `hourly_rate` stays `unknown`, the estimate cannot be
approved"**. Read against that line, this run's rate was a documented rule broken by the author and missed by three
review rounds. The price below stands as what it was — `calc` over a rate a person chose — and the estimate in run E is
where the method's own answer to the same question is recorded.
