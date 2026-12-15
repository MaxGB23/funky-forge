import assert from 'node:assert/strict';
import test from 'node:test';

import { parseGateReport, validateGateReport } from '../src/lib/gate.js';

const STANDING = `sha256:${'b'.repeat(64)}`;
const OTHER = `sha256:${'c'.repeat(64)}`;

function report({
  phase = 'design',
  verdict = 'PASS',
  depth = 'deep',
  reviewer = 'design',
  findings = 1,
  notVerified = '[]',
  accepted = '[]',
  artifactHash = `sha256:${'a'.repeat(64)}`,
  schema = '1',
  methodVersion = '1',
  headings = '### F1 - Severity: medium - Something\n',
} = {}) {
  const acceptedBlock = accepted === '[]' ? 'accepted_risks: []' : `accepted_risks:\n${accepted}`;
  const binding = artifactHash === null ? '' : `artifact_hash: ${artifactHash}\n`;
  return `---
schema: ${schema}
method_version: ${methodVersion}
phase: ${phase}
verdict: ${verdict}
depth: ${depth}
escalation_reason: null
reviewer: ${reviewer}
date: 2026-10-02
findings: ${findings}
not_verified: ${notVerified}
${acceptedBlock}
${binding}---

${headings}`;
}

function validate(text, phase = 'design', bodyHash = STANDING) {
  return validateGateReport({ text, phase, file: `gates/2-${phase}.md`, bodyHash });
}

function acceptance(finding, bodyHash) {
  return `  - finding: ${finding}\n    severity: high\n    reason: accepted for launch\n    accepted_by: the client\n    date: 2026-10-02\n    body_hash: ${bodyHash}\n`;
}

test('a well formed report passes', () => {
  const result = validate(report());
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.findings, 1);
});

test('a report without schema or method_version is refused, and the message names file, found, supported and action', () => {
  const missing = validate(report().replace('schema: 1\n', ''));
  assert.deepEqual(missing.errors.map((error) => error.code), ['SCHEMA_UNSUPPORTED']);
  assert.match(missing.errors[0].message, /gates\/2-design\.md/);
  assert.match(missing.errors[0].message, /found null/);
  assert.match(missing.errors[0].message, /must be 1/);
  assert.match(missing.errors[0].message, /docs\/artifacts\.md/, 'the refusal names the action and where it lives');

  const unversioned = validate(report().replace('method_version: 1\n', ''));
  assert.deepEqual(unversioned.errors.map((error) => error.code), ['METHOD_VERSION_UNSUPPORTED']);
  assert.match(unversioned.errors[0].message, /gates\/2-design\.md/);
  assert.match(unversioned.errors[0].message, /found null/);
  assert.match(unversioned.errors[0].message, /must be 1/);
  assert.match(unversioned.errors[0].message, /docs\/artifacts\.md/);
});

test('a wrong schema or method_version on a report is refused with the found and supported values', () => {
  const schema = validate(report({ schema: '2' }));
  assert.deepEqual(schema.errors.map((error) => error.code), ['SCHEMA_UNSUPPORTED']);
  assert.match(schema.errors[0].message, /found 2/);
  assert.match(schema.errors[0].message, /must be 1/);

  const method = validate(report({ methodVersion: '3' }));
  assert.deepEqual(method.errors.map((error) => error.code), ['METHOD_VERSION_UNSUPPORTED']);
  assert.match(method.errors[0].message, /found 3/);
  assert.match(method.errors[0].message, /must be 1/);
});

test('BLOCK cannot advance', () => {
  const result = validate(report({ verdict: 'BLOCK' }));
  assert.deepEqual(result.errors.map((error) => error.code), ['BLOCK_VERDICT']);
});

test('the declared finding count must match the headings', () => {
  const result = validate(report({ findings: 2 }));
  assert.deepEqual(result.errors.map((error) => error.code), ['GATE_REPORT_MALFORMED']);
  assert.match(result.errors[0].message, /findings says 2 but the report has 1/);
});

test('a malformed finding heading is reported with its line and names the round-prefixed grammar', () => {
  const result = validate(report({ headings: '### R2-1 - Severity: high\n' }));
  const error = result.errors.find((entry) => entry.code === 'GATE_REPORT_MALFORMED' && /finding heading/.test(entry.message));
  assert.ok(error);
  assert.match(error.message, /\[R<round>-\]F<id>/, 'the message names the round prefix the regex accepts');
  assert.match(error.message, /Severity/);
  assert.match(error.message, /### R2-1 - Severity: high/, 'quotes the offending line');
});

test('a phase that does not match the artifact is malformed', () => {
  const result = validate(report({ phase: 'estimate' }));
  assert.ok(result.errors.some((error) => /phase is "estimate"/.test(error.message)));
});

test('PASS_WITH_RISKS requires an entry carrying the standing body_hash per blocker and high finding', () => {
  const headings = '### F1 - Severity: high - Money\n### F2 - Severity: medium - Words\n';
  const missing = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 2, headings }));
  assert.deepEqual(missing.errors.map((error) => error.code), ['RISK_NOT_ACCEPTED']);
  assert.match(missing.errors[0].message, /R1-F1/);

  const passed = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 2, headings, accepted: acceptance('R1-F1', STANDING) }));
  assert.deepEqual(passed.errors, []);
});

test('an acceptance without a well-formed body_hash is malformed', () => {
  const headings = '### F1 - Severity: high - Money\n';
  const bare = '  - finding: R1-F1\n    severity: high\n    reason: accepted for launch\n    accepted_by: the client\n    date: 2026-10-02\n';
  const missing = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted: bare }));
  assert.ok(missing.errors.some((error) => error.code === 'GATE_REPORT_MALFORMED' && /body_hash/.test(error.message)));
  const mangled = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted: acceptance('R1-F1', 'sha256:ABC') }));
  assert.ok(mangled.errors.some((error) => error.code === 'GATE_REPORT_MALFORMED' && /body_hash/.test(error.message)));
});

test('an acceptance signed for another body does not satisfy a high finding', () => {
  const headings = '### F1 - Severity: high - Money\n';
  const stale = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted: acceptance('R1-F1', OTHER) }));
  assert.deepEqual(stale.errors.map((error) => error.code), ['RISK_NOT_ACCEPTED']);
  assert.match(stale.errors[0].message, /another body/);
  assert.match(stale.errors[0].message, /check --json/);
});

test('a re-acceptance carrying the standing body_hash supersedes a stale entry', () => {
  const headings = '### F1 - Severity: high - Money\n';
  const accepted = `${acceptance('R1-F1', OTHER)}${acceptance('R1-F1', STANDING)}`;
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted }));
  assert.deepEqual(result.errors, []);
});

test('a resolution fixed in the standing body satisfies a high finding without an acceptance', () => {
  const headings = `### F1 - Severity: high - Money\n- Decision: fixed in ${STANDING}\n`;
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings }));
  assert.deepEqual(result.errors, []);
});

test('a resolution naming another body does not satisfy a high finding', () => {
  const headings = `### F1 - Severity: high - Money\n- Decision: fixed in ${OTHER}\n`;
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings }));
  assert.deepEqual(result.errors.map((error) => error.code), ['RISK_NOT_ACCEPTED']);
});

test('a resolution whose hash is not a hash is malformed', () => {
  const headings = '### F1 - Severity: high - Money\n- Decision: fixed in a later revision\n';
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings }));
  assert.ok(result.errors.some((error) => error.code === 'GATE_REPORT_MALFORMED' && /fixed in/.test(error.message)));
  assert.ok(result.errors.some((error) => /sha256:<64 lowercase hex>/.test(error.message)));
});

test('a #### note inside a finding block does not end the block', () => {
  const headings = `### F1 - Severity: high - Money\n#### why this was fixed\n- Decision: fixed in ${STANDING}\n`;
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 1, headings }));
  assert.deepEqual(result.errors, []);
});

test('an accepted risk citing an unknown finding is malformed', () => {
  const accepted = acceptance('F9', STANDING);
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', accepted }));
  assert.ok(result.errors.some((error) => error.code === 'GATE_REPORT_MALFORMED' && /not a finding/.test(error.message)));
});

test('round-scoped ids keep two rounds apart', () => {
  const headings = '### F1 - Severity: low - Old round\n### R3-F1 - Severity: high - New round\n';
  const parsed = parseGateReport(report({ findings: 2, headings }));
  assert.deepEqual(parsed.findings.map((finding) => finding.id), ['R1-F1', 'R3-F1']);
  const result = validate(report({ verdict: 'PASS_WITH_RISKS', findings: 2, headings, accepted: acceptance('R3-F1', STANDING) }));
  assert.deepEqual(result.errors, []);
});

test('a report without artifact_hash warns that it is unbound, and still passes', () => {
  const result = validate(report({ artifactHash: null }));
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings.map((warning) => warning.code), ['GATE_REPORT_UNBOUND']);
  const message = result.warnings[0].message;
  assert.match(message, /artifact_hash/);
  assert.match(message, /check --json/);
  assert.match(message, /as it stood when the review ran/);
  assert.ok(message.length < 180, 'one line at the gate: the reasoning lives in docs/cli.md');
  assert.doesNotMatch(message, /sha256:/, 'the warning must not hand the user a hash to paste');
});

test('an artifact_hash that is not a hash is malformed, not stale', () => {
  const result = validate(report({ artifactHash: 'sha256:ABC' }));
  assert.deepEqual(result.errors.map((error) => error.code), ['GATE_REPORT_MALFORMED']);
  const message = result.errors[0].message;
  assert.match(message, /artifact_hash/);
  assert.match(message, /sha256:ABC/, 'the message quotes the value the report carries');
  assert.doesNotMatch(message, /sha256:[0-9a-f]{64}/, 'the message must not supply a correct hash to paste');
  assert.deepEqual(result.warnings, []);
});

test('not_verified must be present even when empty', () => {
  const text = report().replace('not_verified: []\n', '');
  const result = validate(text);
  assert.ok(result.errors.some((error) => /not_verified/.test(error.message)));
});

test('an accepted risk without a reason or an owner warns', () => {
  const accepted = `  - finding: F1\n    severity: medium\n    reason: ""\n    accepted_by: ""\n    date: 2026-10-02\n    body_hash: ${STANDING}\n`;
  const result = validate(report({ accepted }));
  assert.deepEqual(result.errors, []);
  assert.equal(result.warnings.filter((warning) => warning.code === 'RISK_REASON_MISSING').length, 2);
});

test('only level-three headings are findings; deeper headings are ignored', () => {
  const headings = '### F1 - Severity: medium - Real\n\n#### F2 decision notes\n\n##### F3 detail\n';
  const parsed = parseGateReport(report({ findings: 1, headings }));
  assert.deepEqual(parsed.findings.map((finding) => finding.id), ['R1-F1']);
  assert.deepEqual(parsed.malformed, []);
});

test('a level-three heading that is not a finding is malformed', () => {
  const result = validate(report({ headings: '### Notes\n' }));
  assert.ok(result.errors.some((error) => /finding heading/.test(error.message)));
});

test('escalation_reason must be present even when it is null', () => {
  const text = report().replace('escalation_reason: null\n', '');
  const result = validate(text);
  assert.deepEqual(result.errors.map((error) => error.code), ['GATE_REPORT_MALFORMED']);
  assert.match(result.errors[0].message, /escalation_reason/);
});

test('a light review with a high finding must state why it escalated', () => {
  const headings = '### F1 - Severity: high - Money\n';
  const accepted = acceptance('R1-F1', STANDING);
  const silent = validate(report({ depth: 'light', verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted }));
  assert.deepEqual(silent.errors.map((error) => error.code), ['GATE_REPORT_MALFORMED']);
  assert.match(silent.errors[0].message, /R1-F1/);

  const escalated = validate(
    report({ depth: 'light', verdict: 'PASS_WITH_RISKS', findings: 1, headings, accepted }).replace(
      'escalation_reason: null',
      'escalation_reason: "the light pass returned a high finding"',
    ),
  );
  assert.deepEqual(escalated.errors, []);
});
