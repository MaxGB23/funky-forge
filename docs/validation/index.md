# Validation runs

The method claims a price a person can defend. These are the runs that tested the claim, written from the
transcripts rather than from memory — each records what was asked, what the tool answered, and where it was wrong.

| Run | What it covered | Where it came from |
|---|---|---|
| [Project A](project-a.md) | A small project planned by hand, all four phases, no tool in the loop | The method as written, followed by a person |
| [Project B](project-b.md) | A medium project, planned by hand, with the reviewer's disagreements kept | The method as written, including its friction |
| [Project C](project-c.md) | A small project through the CLI for the first time | `funky-forge` itself, all four phases |
| [Run D](run-d.md) | A bakery priced through the CLI, with every review from a session that never saw the author | `funky-forge`, a simulated character and seven fresh-session reviews |
| [Run E](run-e.md) | The distributor run C measured, and the place the method stops when no rate exists | `funky-forge`, stopped at `RATE_MISSING` |
| [Run F](run-f.md) | The large company (Alimentos del Bajío Norte), the flow put on its largest size | `funky-forge`, stopped at `design` after six `BLOCK` rounds |
| [Run G](run-g.md) | The domain expert (a four-person law office), the small project | `funky-forge`, all four phases approved; MXN 237,744 expected |

A run is evidence, not a testimonial: the findings it recorded are findings the method has had to answer for. The
gaps a run leaves open are listed in the page's own `not verified` section, because a validation page that claims
everything would be the first thing worth distrusting.

## Run identity and cost (S10)

The cost record B14 asked for (`odd/backlog.md`) and B2 S8 named (`odd/tasks/b2-simulated-runs.md:36-39`), one row
per run in the fields S10 lists (`odd/tasks/release-bundle.md:118-129`). A cell no run recorded reads
`not recorded`; a measure the runtime did not report reads `not measured`. Runs C, D and E predate the record and are
not retrofitted: their rows carry what their pages record, and where their pages are silent the cell says so.

| Run | Brief | Package, candidate commit, tarball | Harness, model, prompt set | Wall clock | Tokens in / out | Money of the run | Commands and exit codes |
|---|---|---|---|---|---|---|---|
| C | the scenario in `project-c.md:17-29`; brief hash `not recorded` | CLI `funky-forge`; version, commit, tarball `not recorded` | harness, model, prompt set `not recorded` | `not recorded` | `not measured` | `not measured` | `not recorded` (excerpts in `project-c.md:30-57`) |
| D | the bakery message in `run-d.md:4-10`; brief hash `not recorded` | CLI `funky-forge`; version, commit, tarball `not recorded` | the character runtime; model, prompt set `not recorded` | one sitting `09:20:59` to `11:05:09` (`run-d.md:26`) | `not measured` (`run-d.md:26-28,88`) | `not measured` (`run-d.md:88`); product price MXN 19,211 once at MXN 300/h chosen by the practitioner (`run-d.md:30-32,101-107`) | `not recorded` |
| E (first) | the distributor message, facts from `project-c.md:19-21`; brief hash `not recorded` | CLI `funky-forge`; version, commit, tarball `not recorded` | harness, model, prompt set `not recorded` | `not recorded` | `not measured` (`run-e.md:81`) | `not measured`; no price, stopped at `RATE_MISSING` | `not recorded` |
| E re-run | `b8c35d48f5a9be941045c31902113326db1311d6018d27751549f0793ed3006e` | `funky-forge` 0.3.1, tarball `abfc1d2ed4cead7848764fc06517544064fc20659a2c5c747e3fe0e658effe3c`, commit `624c9b8151955cd9d0de1069c93ee53af785c49e` | Pi subagents (`funky-lakra`), model `not recorded`; skill `cb5e6bbae6f8535647e3caadc2048e1aa3daef7ec290adb7c4ce4a96854a4b9b` (`run-e.md:114`) | ~50 minutes total for the restarted run; per phase `not recorded` (`run-e.md:108`) | `not measured` (`run-e.md:109`) | `not measured`; price MXN 170,430 expected at MXN 375/h `user-provided` (`run-e.md:98-100,110`) | in `odd/transcripts/run-e-rerun.md` |
| F | `c465e5fde18f42bcab5047bcd2a2a72cf5de6068556a4cdd5bd0b53de2a51f50` | `funky-forge` 0.3.1, tarball `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61`, commit `709a227` | Pi subagents (`funky-lakra`), model `not recorded`; skill `cb5e6bba…` (`odd/transcripts/run-f.md:13`) | ~70 minutes total; per phase `not recorded` (`run-f.md`) | `not measured` | `not measured`; no price | in `odd/transcripts/run-f.md` |
| G | `2821f29f11adf850466fd921b72eefd3b56d831c7b31cd832db0204f2eee2357` | `funky-forge` 0.3.1, tarball `c6aad561fc7674605aadf6dde2bb48a2d5ea64b187c9ce59c934ba9e175e2d61`, commit `f33e1e9` | Pi subagents (`funky-lakra`), model `not recorded`; skill `cb5e6bba…` (`odd/transcripts/run-g.md:13`) | ~76 minutes total; per phase `not recorded` (`run-g.md`) | `not measured` | `not measured`; price MXN 237,744 expected at MXN 450/h `user-provided` | in `odd/transcripts/run-g.md` |

## Reviews, gate corrections and check failures

| Run | Rounds per phase (problem / design / estimate / proposal) | Findings sequence | Gate rounds and corrections | `check` failures by code | Outcome |
|---|---|---|---|---|---|
| C | 16 / 9 / 5 / 4 = 34 reviews (`project-c.md:34-37,115`) | 4 / 8 / 7 / 3 = 22 findings (`project-c.md:34-37,92`) | one terminal gate report per phase; corrections `not recorded` (`project-c.md:34-37`) | `DEPENDENCY_NOT_APPROVED`, `APPROVED_CONTENT_CHANGED`, `MISSING_FIELD` (`project-c.md:52,64,67,109`); the page notes no finding was caught by `check` (`project-c.md:13`) | all four phases approved; rate 500 MXN/h declared reference |
| D | 1 / 2 / 2 / 2 = 7 (`run-d.md:14-21`) | 3 / 12 / 14 / 12 = 41 (`run-d.md:14-21`) | 4 terminal gate reports; three phases rewritten once (`run-d.md:21`); per-finding corrections `not recorded` | `APPROVAL_GATE_FAILED` (finding-heading contract, `run-d.md:73-75`); other codes `not recorded` | all four phases approved; MXN 19,211 once |
| E (first) | 1 / 2 / — / — = 3 (`run-e.md:14-18`) | 4 / 12 / — / — = 16 (`run-e.md:14-18`) | 2 gate reports (problem, design); corrections `not recorded` | `GATE_REPORT_MISSING`, `RATE_MISSING` (`run-e.md:47-48`) | stopped at `estimate`, `RATE_MISSING`; no price |
| E re-run | 1 / 2 / 2 / 3 = 8 (`run-e.md:111`) | 50 findings, 49 fixed, 1 accepted risk (`R2-F2`) (`run-e.md:111`); per-round sequence in `odd/transcripts/run-e-rerun.md` | 8 gate report records; 49 corrections, 1 accepted risk | `GATE_REPORT_MISSING`, `RATE_MISSING`, `BLOCK_VERDICT`; warnings none (`run-e.md:112`) | all four phases approved; MXN 170,430 expected |
| F | 2 / 6 / — / — = 8 (`run-f.md`) | 7, 7 (problem) and 8, 8, 8, 8, 8, 8 (design) = 62 findings; 54 fixed, 8 unresolved, 0 accepted (`run-f.md`) | 8 gate report records; 54 corrections; design rounds 3–6 authorized by the client in `decisions.md` | `GATE_REPORT_MISSING` (once per phase before its gate), `BLOCK_VERDICT` (problem r1, design r1–r6); warnings none | stopped at `design` (6 `BLOCK` rounds; client withdrew the scope); no price |
| G | 1 / 2 / 3 / 1 = 7 (`odd/transcripts/run-g.md:119`) | 3, 8, 8, 6, 7, 7, 3 = 42 findings; 42 fixed, 0 accepted (`run-g.md`) | 7 gate report records; 42 corrections; one round beyond the cap (estimate round 3, authorized in `decisions.md`) | `GATE_REPORT_MISSING` (once per phase before its gate), `RATE_MISSING` (one `calc` before the rate), `BLOCK_VERDICT` (design r1; estimate r1, r2); warnings none (`odd/transcripts/run-g.md:118`) | all four phases approved; MXN 237,744 expected |

## Does the cost match the kind of project? (B14, the benchmark question)

The owner's question (recorded in `odd/backlog.md` B14 and `odd/tasks/release-bundle.md` L7) is whether the time and
token cost of planning match the kind of project, adaptively, with evidence that only what was necessary and
justified got done — a simple project must not spin through loops the way plan C did.

What the records show, with the limits stated:

- **Review rounds track the review reality and the cap.** Run C (pre-cap) took 16 / 9 / 5 / 4 = 34 reviews; every run
  with fresh external reviewers took far fewer: D 1 / 2 / 2 / 2 = 7, E re-run 1 / 2 / 2 / 3 = 8, G (small) 1 / 2 / 3
  / 1 = 7. The large company F did not converge: six `design` rounds, each returning new `blocker` or `high` findings
  (8 findings every round), stopped only when the client withdrew the scope after round 6. Under the cap, G's
  `problem` and `proposal` stopped after one round each, `design` stopped at the two-round cap with the remaining
  `high` already fixed (the client declined a third round), and `estimate` used one client-authorized third round
  because its two `high` findings were client questions; the price moved once, by MXN 10,530, when the only missing
  cost line (the post-go-live hours) was priced. The cap bounded the small project with one human decision; it did
  not bound the large one without four.
- **Price moves for a reason, not per round.** G: 227,214 → 237,744 once (post-go-live hours added on a review
  finding); E re-run: 170,430 with a client-decided rate; D: 19,211 at a rate its practitioner chose before the rate
  rule; E: no price, stopped at `RATE_MISSING`; F: no price.
- **Token and money cost of the runs themselves:** `not measured` in all six runs. The runtime reported no token
  counts and an estimate was refused; the command that would measure them (the runtime usage report, per phase and
  round) was not recorded. The B14 question therefore cannot be answered in tokens from these records, and the money
  of a run is recorded nowhere.
- **Wall clock** is recorded only as whole-run figures: D one sitting (`09:20:59`–`11:05:09`), E re-run ~50 minutes,
  F ~70, G ~76; per-phase wall clock is `not recorded` in every run, and C and E have none.

### The gaps this record names

1. **No token or run-money measurement exists in any run.** All six rows read `not measured`; until a run records
   the runtime usage report per phase and round, "tokens proportionate to the project" is not evidenced.
2. **Per-phase wall clock is `not recorded` everywhere**; only four whole-run figures exist.
3. **One small project under the cap.** G fills the earlier gap of "no small project under B1" with a single run;
   D and E re-run predate the cap, no medium project has run under it, and one sample cannot establish a pattern.
4. **No large-project price exists.** F (the only large scenario) stopped at `design`, so the price records hold
   small and medium projects only; a comparison of price or rounds by project size rests on C, D, E re-run and G,
   not on a completed large run.
5. **Model and prompt set are incomplete.** Model is `not recorded` wherever S10 asks; the prompt set is recorded only
   for E re-run, F and G (skill hash), so no per-model cost comparison is possible from these runs.
