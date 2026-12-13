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

`artifact_hash` is the fingerprint of the body the review read: a well-formed value naming another
body is `GATE_REPORT_STALE`, and a report without one warns `GATE_REPORT_UNBOUND` and still passes.
It proves correspondence, not diligence: the report describes this body, and nothing about whether
the review was done well.

## Verdicts

| Verdict | Meaning | Advance |
|---|---|---|
| `PASS` | No material findings | Yes, after human approval |
| `PASS_WITH_RISKS` | Findings exist and are accepted | Yes, only if every `blocker`/`high` finding has an `accepted_risks` entry |
| `BLOCK` | A finding must be fixed | No |

## Gate report

`.funky-forge/gates/<n>-<phase>.md`, with `1-problem`, `2-design`, `3-estimate`, `4-proposal`:

```yaml
---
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
- Decision: accepted by <human> on 2026-10-22 / fixed in a later revision
```

One heading per finding, with the decision inside that block. Deeper headings (`####`) are notes,
not findings: `check` counts level-three headings only, and `findings` in the frontmatter must equal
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
```

An entry citing an id that is not a finding in the same report is `GATE_REPORT_MALFORMED`; under
`PASS_WITH_RISKS`, every `blocker` and `high` finding without an entry is `RISK_NOT_ACCEPTED`, and
`verdict: BLOCK` is `BLOCK_VERDICT`. `not_verified` must be present even when it is empty.
`funky-forge check <phase>` enforces all of this; `--strict` also turns its warnings into failures.

## Convergence

A phase cannot be reviewed forever. After two rounds that end in `BLOCK` on the same phase, the
next decision belongs to the human: accept the remaining findings as risks (with an `accepted_risks`
entry each) or stop and change the brief so the phase no longer has to solve that problem. A third
round is allowed only when the second round's findings were fixed and the new findings are
different in kind; it is never for re-wording the same objection.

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
| Web access | No rate research: `hourly_rate` stays `unknown`, the estimate cannot be approved |

