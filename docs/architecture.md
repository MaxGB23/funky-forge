# Architecture

funky-forge is two halves that never duplicate each other: a **method** an agent follows, and a
**CLI** that refuses to let the method's own rules be broken by accident. Everything a project
knows lives in four Markdown files and four gate reports on disk; there is no database, no service,
and no hidden state.

## The four layers

| Layer | Lives in | Changes when | Who reads it |
|---|---|---|---|
| Method pack | `skill/` | The process changes | The agent, in the project where it was installed |
| CLI | `bin/`, `src/` | A rule becomes checkable | The agent, through the shell |
| Project artifacts | `.funky-forge/*.md` | You plan | You, the agent, the reviewer, the CLI |
| Gate reports | `.funky-forge/gates/*.md` | A review happened | The CLI, and whoever audits the decision |

`install` copies the first layer into a harness skill directory. The other three are created per
project by `init` and written by the agent. Because the pack travels inside the tarball, it declares
the package version in its own frontmatter, and `install` compares the copy on disk against the one it
ships: that is how a stale pack becomes visible instead of silently wrong.

## Data flow

```
you ──conversation──▶ orchestrator agent
                          │  writes
                          ▼
                  .funky-forge/brief.md ──▶ funky-forge check problem
                          │                        │ errors? fix and repeat
                          │  delegates (read-only) ▼
                          └──────────────▶ reviewer agent ──▶ verdict + findings
                                                          │
                                     recorded by the orchestrator
                                                          ▼
                                          .funky-forge/gates/1-problem.md
                                                          │
                                              check problem again
                                                          ▼
                                              you: approve or iterate
                                                          │
                        funky-forge approve problem --by "you"
                                                          ▼
                                        next phase may start
```

The same loop runs four times. Phase 2 cannot start until phase 1 is `approved`, and the CLI
enforces it.

## Phase graph

```
problem ──▶ design ──▶ estimate ──▶ proposal
(brief.md)  (design.md)  (estimate.md)  (proposal.md)
```

Each artifact declares its dependencies in frontmatter, and the matrix is fixed:

| Artifact | `depends_on` | Gate report |
|---|---|---|
| `brief.md` | `[]` | `gates/1-problem.md` |
| `design.md` | `[problem]` | `gates/2-design.md` |
| `estimate.md` | `[problem, design]` | `gates/3-estimate.md` |
| `proposal.md` | `[problem, design, estimate]` | `gates/4-proposal.md` |

Editing an approved artifact does not silently propagate: the hash no longer matches, `check` fails
with `APPROVED_CONTENT_CHANGED`, and `funky-forge stale <phase>` revokes the approval and marks every
**approved** dependent `stale`, leaving one that was never approved byte-identical and reported
`unchanged`. The rule is "the artifact is the state", never a side file.

## Who decides what

| Question | Owner | Why |
|---|---|---|
| Is the schema, the arithmetic, the hash, or the dependency chain valid? | The CLI | Deterministic, repeatable, no judgement needed |
| Is the scope right, is the risk acceptable, does the price make sense? | The reviewer | Needs reading the whole document, not a regex |
| Do we advance, accept a risk, or pay for another round? | You | Consequence lands on the project, not on the tool |

A phase advances only when all three agree: `check` passes, the gate report is not `BLOCK`, and you
approve.

## Repository layout

```text
funky-forge/
  bin/funky-forge.js        entry point: exit code only, no logic
  src/cli.js                command table, argument parsing, generated help
  src/commands/             install, init, check, approve, stale, calc
  src/lib/                  parsers, artifact rules, estimate math, cross-checks, gate rules
  src/lib/evaluate.js       the one evaluation check renders and approve refuses on
  src/commands/check.js     renders that evaluation; read-only, and the only home of --strict
  src/commands/approve.js   writes the approval the evaluation allows, then re-verifies the hash
  src/commands/stale.js     revokes an approval and propagates staleness to every approved dependent
  skill/                    the method pack, copied verbatim by install
    SKILL.md                the only registered skill
    references/             phase contracts, review contract, schemas
    templates/              the six files init writes
  tests/                    node --test, real temporary directories
  docs/                     this documentation and the validation evidence
  rfcs/                     the design record behind the method
```

The diagrams this documentation explains in prose live in [docs/images/diagrams.md](images/diagrams.md),
source beside each picture, so a figure can be corrected without redrawing it.

`src/lib` holds the parsers and the rules. All but one are pure functions over text and data;
`evaluate.js` is the exception and it only reads: it resolves the paths itself from the `{cwd, phase}`
it is handed, then reads the phase artifact, the gate report, the approved dependents, and the
assumptions and estimate the proposal cross-checks need, skipping whatever is absent. It writes
nothing. `src/commands` holds all the effects.

## The stack, and why not TypeScript

JavaScript ESM, `node --test` with `node:assert/strict`, JSDoc types, no build step, no `dist/`. This
is a choice, not an obligation: unlike `funky-secure`, this package does not audit a supply chain, so a
dev dependency would cost it an argument it never made. What it does share is the shape of the problem
— the input is someone else's document. `check` parses a brief, a problem, a design and gate reports
other people wrote, and frontmatter is `string` at that boundary: a type cannot say "this heading is
missing" or "this table has no hours", and the rule that does is the validator.

Two costs are accepted rather than hidden. A property typo and an incomplete refactor surface at
runtime, not at compile time. And a `dist` would be worse than either: this binary is installed
globally, and a stale build is undetectable from the user's side — what runs would no longer be what a
reviewer read. JSDoc keeps the checker reachable without the artifact (`tsc --noEmit`), so what was
deferred is the build, not the verification. The decision flips if the package gains a public
programmatic API or the codebase grows shared state across many modules.

The reasoning predates the first line of code, in `odd/tasks/initial-implementation.md` (S7, L2-L3),
where "TS ESM y vitest" was proposed and rejected. Vitest went for the same reason: real temporary
directories need no mocks, and a test framework would be a second dev dependency with no artifact to
show for it.

## Invariants

1. **One command only reads.** `check` never writes; there is no `--fix`. A validator that mutates
   state can revoke approvals silently.
2. **Five writers, all bounded.** `init` writes only inside `.funky-forge/`, and removes no existing
   gate report. `install` writes only inside the target skill directory, replaces a copy that differs
   only after an answer or `--force`, and touches `AGENTS.md`/`CLAUDE.md` only with `--with-pointer`.
   `calc --write` rewrites only the region between the calc markers. `approve` writes the four approval
   keys over an artifact the evaluation passed. `stale` writes a status and the approval keys: it never
   touches a body or a gate report.
3. **The hash is the approval.** `approved_hash` is the SHA-256 of the normalized body, so an edit
   after approval is detectable without trusting anyone's memory.
4. **One question, and only with a terminal.** `install` reads stdin only when it is a terminal,
   because replacing a copy a human may own is their call. With no terminal it prints a `reason:` and
   exits `2` instead, so an agent never hangs. `check`, `calc`, `init`, `approve` and `stale` never
   read stdin at all.
5. **Fixed paths.** Phases map to file names that are not configurable, so two projects never
   disagree about where a decision lives.

## Non-goals

- No code generation, scaffolding, or deployment: funky-forge plans and prices, it does not build.
- No hosted service, dashboard, or web UI.
- No pricing secrets: the rate comes from `assumptions.md`, and a researched rate must cite its
  sources.
- No harness lock-in: the method needs file access and a shell, nothing else.

## Where to go next

- How a phase actually runs: [method.md](method.md)
- Every field and file format: [artifacts.md](artifacts.md)
- Commands, flags, and error codes: [cli.md](cli.md)
