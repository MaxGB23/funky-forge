import { pathToFileURL } from 'node:url';

/** The pull request policy this repository documents in `CONTRIBUTING.md`, enforced instead of hoped
 * for. Three facts decide it, all of them visible in the pull request payload: the body links an
 * issue, exactly one `type:*` label is applied, and the head branch follows `type/description`.
 *
 * The fourth requirement — the issue carries `status:approved` — is a maintainer judgement, so it is
 * not asserted here; `CONTRIBUTING.md` says who checks it.
 */

const BRANCH = /^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)\/[a-z0-9._-]+$/;
const ISSUE_REFERENCE = /\b(?:closes|fixes|resolves|refs)\s+#\d+\b/i;
const TYPE_LABEL = /^type:/;

/**
 * @param {{ body?: string|null, labels?: Array<string>, headRef?: string|null }} input
 * @returns {{ ok: boolean, problems: Array<string> }}
 */
export function checkPolicy({ body = null, labels = [], headRef = null } = {}) {
  const problems = [];

  if (typeof body !== 'string' || !ISSUE_REFERENCE.test(body)) {
    problems.push('the body does not link an issue: write Closes #N, Fixes #N or Refs #N');
  }

  const typeLabels = labels.filter((label) => TYPE_LABEL.test(label));
  if (typeLabels.length !== 1) {
    problems.push(
      typeLabels.length === 0
        ? 'no type:* label: apply exactly one'
        : `${typeLabels.length} type:* labels (${typeLabels.join(', ')}): apply exactly one`,
    );
  }

  if (typeof headRef !== 'string' || !BRANCH.test(headRef)) {
    problems.push(
      `the branch "${headRef ?? ''}" does not match type/description, for example feat/must-have-plural`,
    );
  }

  return { ok: problems.length === 0, problems };
}

/** The payload the workflow hands over, as plain strings. */
export function payloadFromEnv(env = {}) {
  return {
    body: env.PR_BODY ?? '',
    labels: (env.PR_LABELS ?? '')
      .split(',')
      .map((label) => label.trim())
      .filter((label) => label !== ''),
    headRef: env.PR_HEAD_REF ?? '',
  };
}

/**
 * Reads the labels the pull request actually has, instead of the snapshot the event carried.
 * `gh pr create --label` attaches the label while the `opened` run is already reading, so the
 * payload has reported "no type:* label" for pull requests that had one (#77).
 *
 * @param {{ repository: string, number: string, token: string, fetchImpl?: typeof fetch }} context
 * @returns {Promise<string[]>}
 */
export async function labelsFromApi({ repository, number, token, fetchImpl = fetch }) {
  const response = await fetchImpl(`https://api.github.com/repos/${repository}/pulls/${number}`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'user-agent': 'funky-forge-pr-policy',
    },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for pull request #${number}`);
  const payload = await response.json();
  return (payload.labels ?? []).map((label) => (typeof label === 'string' ? label : label.name));
}

/**
 * The gate's entry point in CI: read the labels, then judge with the ones the pull request has. A
 * read that cannot be performed fails the job and says so — it never passes, and never blames the
 * author for a label it could not see.
 *
 * @param {object} [env]
 * @param {{ write: (chunk: string) => boolean }} [stdout]
 * @param {{ write: (chunk: string) => boolean }} [stderr]
 * @param {{ fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<number>} exit code
 */
export async function runWithFreshLabels(env = {}, stdout = process.stdout, stderr = process.stderr, options = {}) {
  const { PR_NUMBER: number, GITHUB_REPOSITORY: repository, GITHUB_TOKEN: token } = env;
  // CI is the presence of a pull request to read. A run that has one but no token cannot read, and
  // falling back to the payload there would accuse the author of a label the run never saw.
  if (!number && !repository) return run(env, stdout, stderr);
  if (!token) {
    stderr.write(`pr-policy: could not read the labels of pull request #${number ?? '(no number)'}: no GITHUB_TOKEN in the environment\n`);
    stderr.write('pr-policy: the event offered none it could be trusted with; see CONTRIBUTING.md\n');
    return 1;
  }

  let labels;
  try {
    labels = await labelsFromApi({ repository, number, token, fetchImpl: options.fetchImpl ?? fetch });
  } catch (error) {
    stderr.write(`pr-policy: could not read the labels of pull request #${number}: ${error.message}\n`);
    stderr.write('pr-policy: the event offered none it could be trusted with; see CONTRIBUTING.md\n');
    return 1;
  }

  return run({ ...env, PR_LABELS: labels.join(',') }, stdout, stderr);
}

/**
 * @param {object} [env]
 * @param {{ write: (chunk: string) => boolean }} [stdout]
 * @param {{ write: (chunk: string) => boolean }} [stderr]
 * @returns {number} exit code
 */
export function run(env = {}, stdout = process.stdout, stderr = process.stderr) {
  const { ok, problems } = checkPolicy(payloadFromEnv(env));

  if (ok) {
    stdout.write('pr-policy: issue link, one type label and a conventional branch name\n');
    return 0;
  }

  for (const problem of problems) stderr.write(`pr-policy: ${problem}\n`);
  stderr.write('pr-policy: see CONTRIBUTING.md\n');
  return 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await runWithFreshLabels(process.env);
}
