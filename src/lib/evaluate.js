/**
 * The one place an artifact's rules are evaluated. `check` renders the result and decides its exit
 * code; `approve` refuses on it and writes the verdict. This module is read-only and has no output
 * side effects, so two commands can never drift apart on what "this artifact is valid" means.
 */

import { existsSync, readFileSync } from 'node:fs';

import { issue, validateApproval, validateFrontmatter } from './artifact.js';
import { bodyHash, readDocument } from './frontmatter.js';
import { componentPricingChecks, designCrossChecks, estimateCrossChecks, proposalCrossChecks } from './crosscheck.js';
import { validateGateReport } from './gate.js';
import { htmlCommentCount, placeholderTokens } from './markdown.js';
import { artifactPath, assumptionsPath, gatePath } from './paths.js';
import { requiredSectionChecks } from './required.js';

/**
 * Evaluate one phase's artifact against every rule the method defines.
 * @param {{cwd?: string, phase: string}} input
 * @returns {{hash: string | null, errors: {code: string, message: string, artifact?: string}[], warnings: {code: string, message: string, artifact?: string}[]}}
 */
export function evaluateArtifact({ cwd = process.cwd(), phase }) {
  const file = artifactPath(phase);
  const path = artifactPath(phase, cwd);
  const errors = [];
  const warnings = [];
  let hash = null;

  if (!existsSync(path)) {
    errors.push(issue('MISSING_ARTIFACT', `${file} does not exist; run funky-forge init or write the artifact first`, file));
    return { hash, errors, warnings };
  }

  let doc;
  try {
    doc = readDocument(readFileSync(path, 'utf8'));
  } catch (error) {
    errors.push(issue('FRONTMATTER_INVALID', error instanceof Error ? error.message : String(error), file));
    return { hash, errors, warnings };
  }

  hash = bodyHash(doc);
  errors.push(...validateFrontmatter(doc.data, phase, file));
  errors.push(...validateApproval(doc.data, hash, file));

  if (doc.data.status === 'stale') {
    errors.push(issue('STALE_ARTIFACT', 'the artifact is stale: a dependency changed after approval; re-review it before advancing', file));
  }

  for (const token of placeholderTokens(doc.body)) {
    errors.push(issue('PLACEHOLDER_FOUND', `placeholder ${token} is still in the body`, file));
  }

  errors.push(...requiredSectionChecks({ phase, body: doc.body, file }));

  errors.push(...dependencyErrors(cwd, phase));
  errors.push(...crossChecks({ cwd, phase, doc, warnings }));

  const gate = gatePath(phase, cwd);
  if (!existsSync(gate)) {
    errors.push(issue('GATE_REPORT_MISSING', `${gatePath(phase)} does not exist; record the review before advancing`, file));
  } else {
    const report = validateGateReport({ text: readFileSync(gate, 'utf8'), phase, file: gatePath(phase) });
    errors.push(...report.errors);
    warnings.push(...report.warnings);
    // Deliberately last: a BLOCK report still reads as a block, with its findings, before the
    // fingerprint says the body moved. `approve` inherits this order through `codes`.
    if (report.artifactHash !== null && report.artifactHash !== hash) {
      errors.push(
        issue(
          'GATE_REPORT_STALE',
          `${gatePath(phase)}: artifact_hash is ${report.artifactHash} but the body now hashes to ${hash}; the report reviewed an older body, so review the current one before advancing`,
          gatePath(phase),
        ),
      );
    }
  }

  const comments = htmlCommentCount(doc.body);
  if (comments > 0) {
    warnings.push(issue('TEMPLATE_COMMENT', `${comments} template comment(s) left in the body; remove them before the gate`, file));
  }

  return { hash, errors, warnings };
}

/**
 * Cross-artifact rules for the phase being checked.
 * @param {{cwd: string, phase: string, doc: {body: string}, errors: {code: string, message: string}[], warnings: {code: string, message: string}[]}} input
 * @returns {{code: string, message: string}[]}
 */
function crossChecks({ cwd, phase, doc, warnings }) {
  if (phase === 'design') {
    const result = designCrossChecks({ designBody: doc.body });
    warnings.push(...(result.warnings ?? []));
    return result.errors;
  }
  if (phase === 'estimate') {
    const assumptions = readOptional(assumptionsPath(cwd));
    const result = estimateCrossChecks({ estimateDoc: doc, assumptionsData: assumptions?.data ?? {} });
    warnings.push(...(result.warnings ?? []));
    const designDoc = readOptional(artifactPath('design', cwd));
    if (designDoc) {
      const pricing = componentPricingChecks({ designBody: designDoc.body, estimateBody: doc.body });
      warnings.push(...(pricing.warnings ?? []));
      return [...result.errors, ...(pricing.errors ?? [])];
    }
    return result.errors;
  }
  if (phase === 'proposal') {
    const assumptions = readOptional(assumptionsPath(cwd));
    const estimateDoc = readOptional(artifactPath('estimate', cwd));
    if (!estimateDoc) return [];
    const estimateResult = estimateCrossChecks({ estimateDoc, assumptionsData: assumptions?.data ?? {} });
    if (!estimateResult.estimate) return [];
    const result = proposalCrossChecks({ proposalBody: doc.body, estimate: estimateResult.estimate });
    warnings.push(...(result.warnings ?? []));
    return result.errors;
  }
  return [];
}

/**
 * @param {string} path
 * @returns {{data: Record<string, unknown>, body: string} | null}
 */
function readOptional(path) {
  if (!existsSync(path)) return null;
  try {
    return readDocument(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Every dependency of a phase must exist and be approved before the phase can advance.
 * @param {string} cwd
 * @param {string} phase
 * @returns {{code: string, message: string, artifact: string}[]}
 */
function dependencyErrors(cwd, phase) {
  const errors = [];
  const dependencies = { problem: [], design: ['problem'], estimate: ['problem', 'design'], proposal: ['problem', 'design', 'estimate'] }[phase] ?? [];
  for (const dependency of dependencies) {
    const file = artifactPath(dependency);
    const path = artifactPath(dependency, cwd);
    if (!existsSync(path)) {
      errors.push(issue('DEPENDENCY_NOT_APPROVED', `${file} does not exist`, file));
      continue;
    }
    let data;
    try {
      data = readDocument(readFileSync(path, 'utf8')).data;
    } catch (error) {
      errors.push(issue('FRONTMATTER_INVALID', `${file}: ${error instanceof Error ? error.message : String(error)}`, file));
      continue;
    }
    if (data.status !== 'approved') {
      errors.push(issue('DEPENDENCY_NOT_APPROVED', `${file} is ${JSON.stringify(data.status ?? null)}; approve it first`, file));
    }
  }
  return errors;
}
