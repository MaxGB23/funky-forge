# Artifact schema

The CLI validates these shapes. Do not invent variants; if a field is missing, add it.

## Frontmatter

| Field | Type | Allowed / default |
|---|---|---|
| `schema` | integer | `1`; anything else is `SCHEMA_UNSUPPORTED` |
| `phase` | string | `problem`, `design`, `estimate`, `proposal` |
| `status` | string | `draft`, `in_review`, `approved`, `stale`, `rejected` |
| `depends_on` | list of phase names | see the matrix below |
| `language` | string | `en`, `es`, or a BCP-47 tag |
| `proposal_language` | string | proposal only; defaults to `language` |
| `approved_by` | string or null | filled at approval |
| `approved_at` | date string or null | `YYYY-MM-DD` |
| `approved_hash` | string or null | `sha256:<64 lowercase hex>` |
| `method_version` | integer | `1` |

Invalid YAML or a missing required key is `FRONTMATTER_INVALID`.

## Dependency matrix

| Artifact | `depends_on` | Gate report |
|---|---|---|
| `brief.md` | `[]` | `gates/1-problem.md` |
| `design.md` | `[problem]` | `gates/2-design.md` |
| `estimate.md` | `[problem, design]` | `gates/3-estimate.md` |
| `proposal.md` | `[problem, design, estimate]` | `gates/4-proposal.md` |

Dependencies are phase names. The mapping to files and gate reports is fixed by the table.

## Status rules

1. `approved` requires every dependency `approved` (`DEPENDENCY_NOT_APPROVED`).
2. Editing an artifact does not rewrite its own frontmatter: the body stops matching `approved_hash`,
   so `check` reports `APPROVED_CONTENT_CHANGED` until the artifact is re-gated.
   `funky-forge stale <phase>` is the command that revokes the approval and marks its **approved**
   dependents `stale`; a dependent that was never approved keeps its bytes and is reported `unchanged`.
3. `check` refuses to pass a `stale` artifact for approval (`STALE_ARTIFACT`).
4. `stale` keeps content; it only loses approval.
5. `rejected` cannot advance until rewritten.

## Normalized body and `approved_hash`

`approved_hash` is `sha256:` plus the lowercase hex SHA-256 of the normalized body:

1. remove the frontmatter block and its `---` delimiters;
2. convert line endings to LF and strip a trailing CR on each line;
3. strip trailing spaces and tabs on each line;
4. trim leading and trailing blank lines;
5. keep exactly one trailing LF;
6. keep `calc` markers and their content.

`funky-forge check --json` returns `bodyHash`. Copy it into `approved_hash`; never compute it by
hand. A mismatch while `approved` is `APPROVED_CONTENT_CHANGED`.

## Gate report

`gates/<n>-<phase>.md`:

| Field | Type | Notes |
|---|---|---|
| `schema` | integer | `1`; anything else is `SCHEMA_UNSUPPORTED` |
| `method_version` | integer | `1`; anything else is `METHOD_VERSION_UNSUPPORTED` |
| `phase` | string | must match the artifact phase |
| `verdict` | string | `PASS`, `PASS_WITH_RISKS`, `BLOCK` |
| `depth` | string | `light` or `deep` |
| `escalation_reason` | string or null | quoting the trigger or the light finding |
| `reviewer` | string | `product`, `design`, or `commercial` |
| `date` | date string | `YYYY-MM-DD` |
| `findings` | integer | must equal the number of finding headings |
| `not_verified` | list of strings | may be empty, must be present |
| `artifact_hash` | string | `sha256:<64 lowercase hex>` of the body the latest round reviewed; absent is `GATE_REPORT_UNBOUND` (warning). A reviewed hash that differs from the standing body is not an error: `approved_hash` binds the body that stands |
| `accepted_risks` | list | see below; every entry carries `body_hash` |

A missing `schema` or `method_version`, or a value other than the one this version reads, is refused with
the code naming the file, the value found, the value supported and the action; there is no dual-shape
reading and no automatic migration (`docs/artifacts.md`).

Finding headings are mandatory and parseable:

```text
### [R<round>-]F<id> - Severity: <blocker|high|medium|low>
```

An optional ` - <title>` tail may follow; `R<round>-` is the round prefix and a bare `F<id>` means
round 1. A malformed heading is `GATE_REPORT_MALFORMED`. A missing report is `GATE_REPORT_MISSING`.
`verdict: BLOCK` is `BLOCK_VERDICT` and cannot advance.

## Accepted risks

For `PASS_WITH_RISKS`, every `blocker` or `high` finding needs an entry carrying `body_hash` — the
fingerprint of the body the human accepted the risk on — or a `- Decision: fixed in sha256:<hash>` in
its own block naming the body the fix stands on:

```yaml
accepted_risks:
  - finding: F1
    severity: high
    reason: "..."
    accepted_by: "<human>"
    date: 2026-10-22
    body_hash: sha256:...
```

An entry satisfies its finding only while its `body_hash` equals the standing body's hash, and a
`fixed in` decision only while its hash does too. A missing or stale acceptance is `RISK_NOT_ACCEPTED`;
an entry without a well-formed `body_hash` and a `fixed in` value that is not a hash are
`GATE_REPORT_MALFORMED`.

## Forbidden content

Placeholder tokens: `TBD`, `TODO`, `FIXME`, `[fill]`. An empty required field is
`MISSING_FIELD`; a placeholder token is `PLACEHOLDER_FOUND`.

Template HTML comments (`<!-- ... -->`) left in an artifact are a warning; under `--strict` they
are an error. Remove them before the gate.

## `check --json`

```json
{
  "ok": false,
  "phase": "design",
  "bodyHash": "sha256:...",
  "errors": [{ "code": "MISSING_MAPPING", "message": "...", "artifact": "design.md" }],
  "warnings": []
}
```

Error codes are stable; messages are meant for humans and may be reworded.
