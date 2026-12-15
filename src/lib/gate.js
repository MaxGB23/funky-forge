/**
 * Gate report parsing and validation. Findings are addressed by round-scoped ids (`R3-F1`), so a
 * citation from a later round cannot silently resolve to an earlier round's finding with the same
 * number. A report carries `schema` and `method_version` like artifacts do, and every acceptance or
 * resolution is bound to the fingerprint of the body it was signed for.
 */

import { APPROVED_HASH, METHOD_VERSION, SCHEMA_VERSION } from './artifact.js';
import { readDocument } from './frontmatter.js';

export const VERDICTS = ['PASS', 'PASS_WITH_RISKS', 'BLOCK'];
export const DEPTHS = ['light', 'deep'];
export const SEVERITIES = ['blocker', 'high', 'medium', 'low'];
export const FINDING_HEADING = /^#{3}\s+(?:R(\d+)-)?F(\d+)\s+[-–]\s+Severity:\s*(blocker|high|medium|low)\b\s*(.*)$/i;
const DECISION_LINE = /^\s*[-*]\s+Decision:\s*(.*?)\s*$/;

/**
 * A bare `F1` means round 1; the round prefix is the only thing that keeps rounds apart.
 * @param {string} id
 * @returns {string}
 */
function normalizeFindingId(id) {
  const trimmed = id.trim();
  return /^F\d+$/.test(trimmed) ? `R1-${trimmed}` : trimmed;
}

/** @param {string} code @param {string} message @param {string} [artifact] */
function issue(code, message, artifact) {
  return artifact ? { code, message, artifact } : { code, message };
}

/**
 * @param {string} text
 * @returns {{data: Record<string, unknown>, findings: {id: string, number: number, round: number, severity: string, title: string, decision: string | null}[], malformed: string[]}}
 */
export function parseGateReport(text) {
  const doc = readDocument(text);
  const findings = [];
  const malformed = [];
  /** @type {{id: string, number: number, round: number, severity: string, title: string, decision: string | null} | null} */
  let current = null;
  for (const line of doc.body.split('\n')) {
    const trimmed = line.trim();
    const heading = trimmed.match(/^(#{1,6})\s/);
    // A heading of level three or shallower ends the finding block above it; `####` and deeper are
    // notes that belong to the block (`skill/references/revision.md:127-130`).
    if (heading && heading[1].length <= 3) current = null;
    if (heading && heading[1].length === 3) {
      const match = trimmed.match(FINDING_HEADING);
      if (!match) {
        malformed.push(trimmed);
        continue;
      }
      const round = match[1] ? Number(match[1]) : 1;
      current = {
        id: `R${round}-F${Number(match[2])}`,
        number: Number(match[2]),
        round,
        severity: match[3].toLowerCase(),
        title: match[4].trim(),
        decision: null,
      };
      findings.push(current);
      continue;
    }
    if (current) {
      const decision = line.match(DECISION_LINE);
      if (decision) current.decision = decision[1];
    }
  }
  return { data: doc.data, findings, malformed };
}

/**
 * Reads the resolution out of a finding's decision. `fixed in sha256:<hash>` names the body the fix
 * stands on; any other `fixed in …` value is malformed, the same treatment an acceptance with a bad
 * `body_hash` gets.
 * @param {{decision: string | null}} finding
 * @returns {{kind: 'none'} | {kind: 'malformed', value: string} | {kind: 'hash', hash: string}}
 */
function resolutionOf(finding) {
  if (finding.decision === null || !/^fixed in\b/i.test(finding.decision)) return { kind: 'none' };
  const value = finding.decision.replace(/^fixed in\b/i, '').trim();
  if (!APPROVED_HASH.test(value)) return { kind: 'malformed', value };
  return { kind: 'hash', hash: value };
}

/**
 * @param {{text: string, phase: string, file: string, bodyHash?: string | null}} input
 * @returns {{errors: {code: string, message: string}[], warnings: {code: string, message: string}[], findings: number, artifactHash: string | null}}
 */
export function validateGateReport({ text, phase, file, bodyHash = null }) {
  const errors = [];
  const warnings = [];
  let parsed;
  try {
    parsed = parseGateReport(text);
  } catch (error) {
    return { errors: [issue('GATE_REPORT_MALFORMED', `${file}: ${error instanceof Error ? error.message : String(error)}`, file)], warnings, findings: 0, artifactHash: null };
  }
  const { data, findings, malformed } = parsed;

  if (data.schema !== SCHEMA_VERSION) {
    errors.push(
      issue(
        'SCHEMA_UNSUPPORTED',
        `${file}: schema must be ${SCHEMA_VERSION}, found ${JSON.stringify(data.schema ?? null)}; this version reads schema ${SCHEMA_VERSION} only — review the phase again and record a report in the current shape (docs/artifacts.md)`,
        file,
      ),
    );
  }
  if (data.method_version !== METHOD_VERSION) {
    errors.push(
      issue(
        'METHOD_VERSION_UNSUPPORTED',
        `${file}: method_version must be ${METHOD_VERSION}, found ${JSON.stringify(data.method_version ?? null)}; this version reads method_version ${METHOD_VERSION} only — review the phase again and record a report in the current shape (docs/artifacts.md)`,
        file,
      ),
    );
  }
  if (data.phase !== phase) errors.push(issue('GATE_REPORT_MALFORMED', `${file}: phase is ${JSON.stringify(data.phase ?? null)} but the artifact is ${phase}`, file));
  if (!VERDICTS.includes(String(data.verdict))) errors.push(issue('GATE_REPORT_MALFORMED', `${file}: verdict must be one of ${VERDICTS.join(', ')}`, file));
  if (!DEPTHS.includes(String(data.depth))) errors.push(issue('GATE_REPORT_MALFORMED', `${file}: depth must be light or deep`, file));
  if (!Object.hasOwn(data, 'escalation_reason')) {
    errors.push(issue('GATE_REPORT_MALFORMED', `${file}: escalation_reason must be present, even when it is null`, file));
  } else if (data.depth === 'light') {
    const trigger = findings.find((finding) => finding.severity === 'blocker' || finding.severity === 'high');
    const reason = typeof data.escalation_reason === 'string' ? data.escalation_reason.trim() : '';
    if (trigger && reason === '') {
      errors.push(
        issue(
          'GATE_REPORT_MALFORMED',
          `${file}: light review contains ${trigger.id} (${trigger.severity}); an escalated light review must say why in escalation_reason`,
          file,
        ),
      );
    }
  }
  if (typeof data.reviewer !== 'string' || data.reviewer.trim() === '') errors.push(issue('GATE_REPORT_MALFORMED', `${file}: reviewer is required`, file));
  if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) errors.push(issue('GATE_REPORT_MALFORMED', `${file}: date must be YYYY-MM-DD`, file));
  if (!Array.isArray(data.not_verified)) errors.push(issue('GATE_REPORT_MALFORMED', `${file}: not_verified must be a list, even when empty`, file));
  // Three states, three codes: no fingerprint is unknown (a warning), a mangled one is a typo the report
  // made (malformed, quoting what it says), and a well-formed one is the reviewed body. The report keeps
  // the fingerprint of the body its latest round read; the standing body is bound by `approved_hash`.
  // The warning never quotes a hash, because a value pasted after the review attests a review nobody ran.
  const recorded = data.artifact_hash;
  const artifactHash = typeof recorded === 'string' ? recorded.trim() : '';
  if (artifactHash === '' && recorded !== undefined && recorded !== null) {
    // Present and not a string: a number, a list, a bare word YAML parsed into something else. That is a
    // report this tool cannot read, not a report that predates the binding.
    errors.push(issue('GATE_REPORT_MALFORMED', `${file}: artifact_hash must be sha256:<64 lowercase hex>, found ${JSON.stringify(recorded)}`, file));
  } else if (artifactHash === '') {
    warnings.push(
      issue(
        'GATE_REPORT_UNBOUND',
        `${file}: no artifact_hash, so nothing ties this report to the body it reviewed; record check --json's bodyHash as it stood when the review ran`,
        file,
      ),
    );
  } else if (!APPROVED_HASH.test(artifactHash)) {
    errors.push(
      issue('GATE_REPORT_MALFORMED', `${file}: artifact_hash must be sha256:<64 lowercase hex>, found ${JSON.stringify(data.artifact_hash)}`, file),
    );
  }

  if (malformed.length > 0) {
    for (const line of malformed) {
      errors.push(
        issue(
          'GATE_REPORT_MALFORMED',
          `${file}: finding heading is not "### [R<round>-]F<id> - Severity: <blocker|high|medium|low>" (an optional " - <title>" tail may follow): ${line.slice(0, 80)}`,
          file,
        ),
      );
    }
  }
  if (typeof data.findings !== 'number') {
    errors.push(issue('GATE_REPORT_MALFORMED', `${file}: findings must be the number of finding headings`, file));
  } else if (data.findings !== findings.length) {
    errors.push(issue('GATE_REPORT_MALFORMED', `${file}: findings says ${data.findings} but the report has ${findings.length} finding headings`, file));
  }
  if (data.verdict === 'BLOCK') {
    errors.push(issue('BLOCK_VERDICT', `${file}: the reviewer returned BLOCK; the phase cannot advance`, file));
  }

  const accepted = Array.isArray(data.accepted_risks) ? data.accepted_risks : [];
  const known = new Set(findings.map((finding) => finding.id));
  /** @type {Map<string, Set<string>>} */
  const acceptances = new Map();
  for (const entry of accepted) {
    const id = normalizeFindingId(typeof entry?.finding === 'string' ? entry.finding : '');
    if (!known.has(id)) {
      errors.push(issue('GATE_REPORT_MALFORMED', `${file}: accepted_risks cites ${JSON.stringify(entry?.finding ?? null)}, which is not a finding in this report`, file));
    }
    const recordedBody = typeof entry?.body_hash === 'string' ? entry.body_hash.trim() : null;
    if (recordedBody === null || !APPROVED_HASH.test(recordedBody)) {
      errors.push(
        issue(
          'GATE_REPORT_MALFORMED',
          `${file}: accepted risk ${id || '(unknown)'} needs body_hash sha256:<64 lowercase hex> — the fingerprint of the body the risk was accepted for — found ${JSON.stringify(entry?.body_hash ?? null)}`,
          file,
        ),
      );
    } else {
      if (!acceptances.has(id)) acceptances.set(id, new Set());
      acceptances.get(id).add(recordedBody);
    }
    if (typeof entry?.reason !== 'string' || entry.reason.trim() === '') {
      warnings.push(issue('RISK_REASON_MISSING', `${file}: accepted risk ${id || '(unknown)'} has no reason`, file));
    }
    if (typeof entry?.accepted_by !== 'string' || entry.accepted_by.trim() === '') {
      warnings.push(issue('RISK_REASON_MISSING', `${file}: accepted risk ${id || '(unknown)'} has no accepted_by`, file));
    }
  }

  for (const finding of findings) {
    const resolution = resolutionOf(finding);
    if (resolution.kind === 'malformed') {
      errors.push(
        issue(
          'GATE_REPORT_MALFORMED',
          `${file}: ${finding.id} says "Decision: fixed in ${resolution.value}"; a resolved finding names the body its fix stands on as "Decision: fixed in sha256:<64 lowercase hex>"`,
          file,
        ),
      );
    }
  }

  if (data.verdict === 'PASS_WITH_RISKS') {
    for (const finding of findings) {
      if (finding.severity !== 'blocker' && finding.severity !== 'high') continue;
      const resolution = resolutionOf(finding);
      if (resolution.kind === 'hash' && resolution.hash === bodyHash) continue;
      const bodies = acceptances.get(finding.id);
      if (bodies && bodyHash !== null && bodies.has(bodyHash)) continue;
      const stale = bodies !== undefined && bodies.size > 0;
      errors.push(
        issue(
          'RISK_NOT_ACCEPTED',
          stale
            ? `${file}: ${finding.id} is ${finding.severity} and its accepted_risks entry names another body; sign a new entry for the body that stands with check --json's bodyHash`
            : `${file}: ${finding.id} is ${finding.severity} and has no accepted_risks entry`,
          file,
        ),
      );
    }
  }
  return { errors, warnings, findings: findings.length, artifactHash: APPROVED_HASH.test(artifactHash) ? artifactHash : null };
}
