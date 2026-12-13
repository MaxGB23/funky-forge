/**
 * `funky-forge calc`: recomputes the estimate from blocks and the rate, and optionally writes the
 * generated table between the `calc` markers. The command never edits frontmatter and never touches a
 * dependent, so the write is not a place that can carry an approval forward: when the estimate is
 * `approved` and the write would move the body the hash covers, it refuses with exit `2` and names
 * what `--force` costs. `stale` remains the command that revokes an approval.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import { APPROVED_HASH } from '../lib/artifact.js';
import { computeEstimate, readEstimateData, renderTable, validateEstimate } from '../lib/estimate.js';
import { EXIT } from '../lib/errors.js';
import { bodyHash, readDocument } from '../lib/frontmatter.js';
import { artifactPath, assumptionsPath } from '../lib/paths.js';

export const CALC_START = '<!-- calc:start -->';
export const CALC_END = '<!-- calc:end -->';

/**
 * @param {string} text
 * @param {string} table
 * @returns {string | null} null when the markers are missing or duplicated
 */
export function replaceCalcRegion(text, table) {
  const starts = text.split(CALC_START).length - 1;
  const ends = text.split(CALC_END).length - 1;
  if (starts !== 1 || ends !== 1) return null;
  const startIndex = text.indexOf(CALC_START);
  const endIndex = text.indexOf(CALC_END);
  if (endIndex < startIndex) return null;
  return `${text.slice(0, startIndex + CALC_START.length)}\n${table}\n${text.slice(endIndex)}`;
}

/**
 * @param {{cwd?: string, flags?: Record<string, string | boolean>, stdout?: (line: string) => void, stderr?: (line: string) => void}} options
 * @returns {number}
 */
export function calc({ cwd = process.cwd(), flags = {}, stdout, stderr } = {}) {
  const out = (line) => (stdout ? stdout(line) : process.stdout.write(`${line}\n`));
  const err = (line) => (stderr ? stderr(line) : process.stderr.write(`${line}\n`));
  const estimateFile = artifactPath('estimate', cwd);
  const assumptionsFile = assumptionsPath(cwd);

  if (!existsSync(estimateFile)) {
    const errors = [{ code: 'MISSING_ARTIFACT', message: `${artifactPath('estimate')} does not exist; run funky-forge init first` }];
    return report({ flags, out, err, errors, ok: false });
  }

  const estimateDoc = readDocument(readFileSync(estimateFile, 'utf8'));
  const assumptionsDoc = existsSync(assumptionsFile) ? readDocument(readFileSync(assumptionsFile, 'utf8')) : { data: {} };
  const { blocks, pricing } = readEstimateData(estimateDoc);
  const rate = assumptionsDoc.data.hourly_rate;
  const currency = typeof pricing?.currency === 'string' ? pricing.currency : assumptionsDoc.data.currency ?? 'USD';

  const errors = validateEstimate({ blocks, pricing, rate, currency: assumptionsDoc.data.currency });
  if (errors.length > 0) return report({ flags, out, err, errors, ok: false });

  const estimate = computeEstimate({
    blocks: /** @type {{id: string, name: string, optimistic: number, likely: number, pessimistic: number}[]} */ (blocks),
    pricing: /** @type {{contingency: number, margin: number, tco_monthly?: number}} */ (pricing),
    rate: /** @type {number} */ (rate),
    currency,
  });
  const table = renderTable(estimate);

  if (flags.write) {
    const replaced = replaceCalcRegion(readFileSync(estimateFile, 'utf8'), table);
    if (replaced === null) {
      const markerErrors = [
        { code: 'CALC_MARKERS_MISSING', message: `${artifactPath('estimate')} needs exactly one ${CALC_START} and one ${CALC_END} pair` },
      ];
      return report({ flags, out, err, errors: markerErrors, ok: false });
    }
    // The approval is the hash, not the bytes: `approved_hash` covers `normalizeBody`, which erases
    // CRLF and trailing whitespace, so a hand-edited file can differ byte-wise while the body the
    // approval covers has not moved. Only a hash that would differ is a body that would move.
    const approvedHash = estimateDoc.data.approved_hash;
    const approved = estimateDoc.data.status === 'approved';
    const hashUsable = typeof approvedHash === 'string' && APPROVED_HASH.test(approvedHash);
    const nextDoc = readDocument(replaced);
    // The approval is the hash, not the bytes: `approved_hash` covers `normalizeBody`, which erases
    // CRLF and trailing whitespace, so a hand-edited file can differ byte-wise while the body the
    // approval covers has not moved. Two different questions, asked separately: would this write
    // change the body at all, and would the approval cover the body it leaves behind.
    const bodyWouldChange = bodyHash(nextDoc) !== bodyHash(estimateDoc);
    const approvalCovers = hashUsable && bodyHash(nextDoc) === approvedHash;

    // Two causes, two messages, both exit `2`: voiding an approval is a decision for the human, and
    // a record without a usable hash cannot be verified at all, so the refusal must not claim the
    // body would change when nothing can say it would. The unusable record refuses every write,
    // including a no-op: there is nothing to compare the result against, so there is no write this
    // command can tell is safe.
    if (approved && !flags.force && !hashUsable) {
      const unusable = [
        {
          code: 'APPROVED_HASH_UNUSABLE',
          message: `${artifactPath('estimate')} is approved but carries no usable hash; run \`funky-forge check estimate\` to see why the approval cannot be verified`,
        },
      ];
      return report({ flags, out, err, errors: unusable, ok: false, code: EXIT.NEEDS_DECISION });
    }
    if (approved && !flags.force && bodyWouldChange && !approvalCovers) {
      const refused = [
        {
          code: 'APPROVED_ESTIMATE_WRITE_REFUSED',
          message: `${artifactPath('estimate')} is approved and the write would change the body; run \`stale estimate\` then this command, or pass --force, after which the approval stands on a changed body and check reports APPROVED_CONTENT_CHANGED`,
        },
      ];
      return report({ flags, out, err, errors: refused, ok: false, code: EXIT.NEEDS_DECISION });
    }

    writeFileSync(estimateFile, replaced, 'utf8');
    if (approved && !approvalCovers) {
      // Reached by a forced write, and by a write that changes nothing on a record whose approval
      // already did not cover the body. One sentence, true in both: what the approval does not
      // cover is the body that is now on disk.
      err('APPROVED_CONTENT_CHANGED: the estimate was approved and this write leaves a body its approval does not cover; re-gate it and approve again');
    }
    if (!flags.json) {
      out(`Updated ${artifactPath('estimate')}:`);
      out(table);
      return 0;
    }
  }

  if (flags.json) {
    out(
      JSON.stringify(
        {
          ok: true,
          currency: estimate.currency,
          blocks: estimate.blocks.map((block) => ({
            id: block.id,
            optimistic: block.optimistic,
            likely: block.likely,
            pessimistic: block.pessimistic,
            expected: Number(block.expected.toFixed(2)),
          })),
          totals: {
            optimistic: estimate.totals.optimistic,
            likely: estimate.totals.likely,
            pessimistic: estimate.totals.pessimistic,
            expected: Number(estimate.totals.expected.toFixed(2)),
          },
          pricing: {
            rate: estimate.pricing.rate,
            contingency: estimate.pricing.contingency,
            margin: estimate.pricing.margin,
            expected: estimate.pricing.expected,
            low: estimate.pricing.low,
            high: estimate.pricing.high,
          },
        },
        null,
        2,
      ),
    );
    return 0;
  }

  out(table);
  return 0;
}

/**
 * @param {{flags: Record<string, string | boolean>, out: (line: string) => void, err: (line: string) => void, errors: {code: string, message: string}[], ok: boolean, code?: number}} input
 * @returns {number}
 */
function report({ flags, out, err, errors, ok, code = EXIT.ERROR }) {
  if (flags.json) {
    out(JSON.stringify({ ok, errors }, null, 2));
    return code;
  }
  for (const error of errors) err(`${error.code}: ${error.message}`);
  return code;
}
