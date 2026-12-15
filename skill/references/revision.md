# Review: depth, brief, verdict

Every phase gets an independent review. This file defines who reviews, how deep, what the brief
says, and what the verdict must contain.

## Principles

Describe intent, scope, permissions, and expected result; never name a tool or a model. Reviewers
are read-only and never fix findings. They are blind: artifacts and cited sources only, no
conversation and no author rationale. A verdict is structured, because prose alone cannot gate a
phase. If the host has no subagents, run the same brief in a fresh session.

## Depth

| Depth | Shape | Cost |
|---|---|---|
| **Light** | One pass, product or client lens, at most 3 findings, no clarification round | One cheap reviewer call |
| **Deep** | Full brief, all lens questions, evidence per finding, at most 8 findings, one clarification round allowed | One substantial reviewer call |

Phase defaults: phase 1 light, phase 2 deep, phase 3 deep, phase 4 light.

## Escalation triggers

Any one makes the phase deep:

1. The brief states more than one core flow.
2. A risk signal is present: money movement, per-client data isolation, real-time behavior,
   external integrations, regulatory compliance, high volume.
3. The proposal introduces scope that is not present in the estimate.
4. The human asks for a deeper review.
5. A light pass returns `BLOCK` or any `blocker`/`high` finding.

For trigger 5: run the same blind brief once more at deep depth and record **only the deep
verdict** as the gate report, with `escalation_reason` quoting the light finding. One escalation
per phase per review cycle; a second deep round is a human decision.

The phase-1 deterministic gate already requires a measurable metric and a quantified or
explicitly `unknown` current cost, so those are not triggers: they fail `check`.

## Brief

```markdown
Delegate an independent review of .funky-forge/<artifact>.md.

- Scope: <artifacts> and the cited sources only. Do not include the conversation or the
  author's conclusions.
- Permissions: read-only. Do not modify files.
- Depth: light | deep.
- Signals: <none, or the risk signals that apply>.
- Lens: <the lens file for this phase>.
- Result: verdict PASS | PASS_WITH_RISKS | BLOCK; depth; findings with severity
  (blocker | high | medium | low), artifact reference, evidence, and suggested fix;
  and a list of what you could not verify.
- If no subagent is available, open a fresh session with this same brief.

The orchestrator records the verdict in gates/<n>-<phase>.md and does not advance when the
verdict is BLOCK.
```

## Result contract

```yaml
verdict: PASS | PASS_WITH_RISKS | BLOCK
depth: light | deep
escalation_reason: null | "..."
artifact_hash: sha256:...   # the bodyHash `check --json` reported when this review ran
findings:
  - id: F1
    severity: blocker | high | medium | low
    artifact: design.md
    section: "Data model"
    evidence: "..."
    suggested_fix: "..."
not_verified:
  - "..."
```

`artifact_hash` is the fingerprint of the body the review read: the report records what the
reviewer saw and never has to claim a body it did not see. `approved_hash` is what binds the body
that stands; a report without `artifact_hash` warns `GATE_REPORT_UNBOUND`. It proves correspondence
with the reviewed body, not diligence: the report says what was read, and nothing about whether the
review was done well.

## Verdicts

| Verdict | Meaning | Advance |
|---|---|---|
| `PASS` | No material findings | Yes, after human approval |
| `PASS_WITH_RISKS` | Findings exist and are accepted | Yes, only if every `blocker`/`high` finding is accepted for the body that stands (an `accepted_risks` entry whose `body_hash` matches it) or fixed in it (`- Decision: fixed in sha256:<hash>`) |
| `BLOCK` | A finding must be fixed | No |

## Gate report

`.funky-forge/gates/<n>-<phase>.md`, with `1-problem`, `2-design`, `3-estimate`, `4-proposal`:

```yaml
---
schema: 1
method_version: 1
phase: design
verdict: PASS
depth: deep
escalation_reason: null
reviewer: design
date: 2026-10-22
findings: 1
not_verified: []
accepted_risks: []
artifact_hash: sha256:...
---
```

Findings are the reviewer's verbatim output. Each one starts with a level-three heading `check` can parse:

```markdown
### F1 - Severity: high
- Artifact: design.md, section "Data model"
- Evidence: ...
- Suggested fix: ...
- Decision: accepted by <human> on 2026-10-22
```

A finding fixed in the body that stands carries `- Decision: fixed in sha256:<hash>` with the
fingerprint of the body its fix produced; the value must be that exact `sha256:<64 lowercase hex>`
shape, and any other `fixed in …` value is `GATE_REPORT_MALFORMED`.

One heading per finding, with the decision inside that block. The block runs from its `###` heading
to the next heading of level three or shallower; deeper headings (`####`) are notes inside it, not
findings: `check` counts level-three headings only, and `findings` in the frontmatter must equal
that count. A finding heading that does not parse is `GATE_REPORT_MALFORMED`.

When a phase is reviewed more than once, prefix the id with the round: `### R3-F1 - Severity: high`.
A bare `F1` means round 1. Prefixing keeps a round-3 finding from being confused with a round-1
finding of the same number, and `accepted_risks` must cite exactly the id the heading declares.

An accepted risk adds an entry to `accepted_risks`, and a paragraph to `decisions.md`:

```yaml
accepted_risks:
  - finding: R3-F1
    severity: high
    reason: "..."
    accepted_by: "<human>"
    date: 2026-10-22
    body_hash: sha256:...
```

Every entry carries `body_hash`, the fingerprint of the body the human accepted the risk on: the
entry satisfies its finding only while that hash equals the body that stands. When the body moves,
the entry is stale — it stays in the report as history — and a new entry carrying the standing
body's hash (`check --json`'s `bodyHash`) is the re-acceptance. An entry without a well-formed
`body_hash` is `GATE_REPORT_MALFORMED`. An entry citing an id that is not a finding in the same
report is `GATE_REPORT_MALFORMED`; under `PASS_WITH_RISKS`, every `blocker` and `high` finding
neither accepted for the standing body nor fixed in it is `RISK_NOT_ACCEPTED`, and `verdict: BLOCK`
is `BLOCK_VERDICT`. `not_verified` must be present even when it is empty.
`funky-forge check <phase>` enforces all of this; `--strict` also turns its warnings into failures.

## Convergence

A phase cannot be reviewed forever. The default cap is **two review rounds per phase**: a third
round, and any further one, is the human's decision, recorded in `decisions.md` with its reason. A
phase stops when a round returns no new `blocker` or `high` finding — the earlier ones resolved or
accepted for the body that stands — whatever the verdict says; the cap is a limit, not a promise
that a round will find something. A feature document records the cap for its own rounds.

Measured: 16 / 9 / 5 / 4 rounds for four documents, 34 reviews, findings oscillating instead of
converging (run C); 1 / 2 / 2 / 2 and 1 / 2 once every round was a real external read (runs D and
E). `docs/validation/project-c.md:34-37,115`, `docs/validation/run-d.md:21-22`,
`docs/validation/run-e.md:14-18`.

## What `check` does not decide

The CLI verifies shape, dependencies, hashes, arithmetic, coverage, price, and gate-reports. It
does not decide:

- whether every estimate block appears in a proposal phase, or whether every brief must-have is
  included or explicitly excluded. Both need a declared correspondence the templates do not carry
  yet; the reviewer reads the three documents and says so.
- whether a component deserves its own estimate block, or whether a component only named under an
  optional heading belongs in the base price. The CLI warns (`COMPONENT_ONLY_OPTIONAL`); the human
  decides.
- whether the price is sensible for the market, and whether the design actually solves the problem.

A passing `check` is a precondition for the gate, never a substitute for the reviewer.

## Fallback

| Capability missing | Fallback |
|---|---|
| Subagents | Fresh session with the same brief |
| Skills | Read `SKILL.md` as a normal document |
| Shell | Manual checks; no `check` or `calc`; state `check: manual` in the report |
| Write access | Paste the artifact and let the human save it |
| Web access | No market research: ask the human for a rate decision and record it with its basis in `assumptions.md` (`## Rate basis`, `hourly_rate_source: user-provided`); a rate nobody decided leaves `hourly_rate: unknown` and the estimate cannot be approved |

