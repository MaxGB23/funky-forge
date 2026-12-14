import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

import { checkPolicy, payloadFromEnv, run, runWithFreshLabels } from '../scripts/check-pr-policy.js';

const GOOD = {
  body: 'Closes #7\n\n## What changed\n- accept the plural must-haves heading\n',
  labels: ['type:bug', 'status:approved'],
  headRef: 'fix/must-have-plural',
};

function capture() {
  return {
    text: '',
    write(chunk) {
      this.text += chunk;
      return true;
    },
  };
}

test('accepts a pull request that links its issue, carries one type label and names its branch', () => {
  assert.deepEqual(checkPolicy(GOOD), { ok: true, problems: [] });
  assert.equal(checkPolicy({ ...GOOD, body: 'Refs #12' }).ok, true, 'a non-closing reference is allowed');
});

test('rejects a body that links no issue', () => {
  const { ok, problems } = checkPolicy({ ...GOOD, body: '## What changed\n- something' });

  assert.equal(ok, false);
  assert.match(problems[0], /does not link an issue/);
});

test('rejects zero or two type labels, never guessing which one is right', () => {
  assert.match(checkPolicy({ ...GOOD, labels: ['status:approved'] }).problems[0], /no type:\* label/);
  assert.match(
    checkPolicy({ ...GOOD, labels: ['type:bug', 'type:docs'] }).problems[0],
    /2 type:\* labels \(type:bug, type:docs\)/,
  );
});

test('rejects a branch that does not follow type/description', () => {
  for (const headRef of ['must-have-plural', 'Fix/Plural', 'fix/', 'fix/Has Spaces']) {
    assert.equal(checkPolicy({ ...GOOD, headRef }).ok, false, `expected ${headRef} to be rejected`);
  }
});

test('the command reports every problem at once and exits 1', () => {
  const stdout = capture();
  const stderr = capture();
  const code = run({ PR_BODY: 'nothing', PR_LABELS: '', PR_HEAD_REF: 'main' }, stdout, stderr);

  assert.equal(code, 1);
  assert.equal(stdout.text, '');
  assert.equal(stderr.text.match(/^pr-policy: /gm)?.length, 4, 'three problems plus the pointer to CONTRIBUTING.md');
});

test('payloadFromEnv trims labels and ignores the empty string', () => {
  assert.deepEqual(payloadFromEnv({ PR_LABELS: ' type:docs , ,status:approved ' }), {
    body: '',
    labels: ['type:docs', 'status:approved'],
    headRef: '',
  });
});

test('running the script as a command enforces the policy instead of passing silently', () => {
  const script = join(import.meta.dirname, '..', 'scripts', 'check-pr-policy.js');

  const good = spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      PR_BODY: 'Closes #1',
      PR_LABELS: 'type:bug',
      PR_HEAD_REF: 'fix/v0.1',
    },
  });
  assert.equal(good.status, 0, good.stderr);

  const bad = spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, PR_BODY: '', PR_LABELS: '', PR_HEAD_REF: '' },
  });
  assert.equal(bad.status, 1, 'an empty payload must fail, not pass by default');
  assert.match(bad.stderr, /see CONTRIBUTING\.md/);
});

test('the labels come from the pull request, not from the snapshot the event carried', async () => {
  const out = capture();
  const err = capture();
  const asked = [];

  const code = await runWithFreshLabels(
    {
      PR_BODY: 'Closes #1',
      PR_LABELS: '',
      PR_HEAD_REF: 'fix/one-line',
      PR_NUMBER: '99',
      GITHUB_REPOSITORY: 'owner/repo',
      GITHUB_TOKEN: 'secret',
    },
    out,
    err,
    {
      fetchImpl: async (url, init) => {
        asked.push({ url, authorization: init.headers.authorization });
        return { ok: true, status: 200, json: async () => ({ labels: [{ name: 'type:bug' }] }) };
      },
    },
  );

  assert.equal(code, 0, `the policy refused a labelled pull request whose payload snapshot was empty: ${err.text}`);
  assert.deepEqual(asked.map((call) => call.url), ['https://api.github.com/repos/owner/repo/pulls/99']);
  assert.equal(asked[0].authorization, 'Bearer secret');
});

test('a read that fails is reported as a failed read, never as a missing label', async () => {
  const out = capture();
  const err = capture();

  const code = await runWithFreshLabels(
    { PR_BODY: 'Closes #1', PR_LABELS: '', PR_HEAD_REF: 'fix/one-line', PR_NUMBER: '99', GITHUB_REPOSITORY: 'o/r', GITHUB_TOKEN: 'secret' },
    out,
    err,
    { fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({}) }) },
  );

  assert.equal(code, 1, 'a read the gate could not perform must not pass the pull request');
  assert.match(err.text, /could not read the labels of pull request #99/, err.text);
  assert.match(err.text, /403/, 'the failure does not name what GitHub answered');
  assert.ok(!/no type:\* label/.test(err.text), 'a failed read was reported as a missing label, which blames the author');
});

test('the workflow reads the labels instead of trusting the event payload', () => {
  const workflow = readFileSync(join(import.meta.dirname, '..', '.github', 'workflows', 'test.yml'), 'utf8');
  assert.ok(
    !workflow.includes('github.event.pull_request.labels'),
    'the policy job still derives its labels from the payload, the snapshot that reports a violation nobody caused',
  );
  assert.match(workflow, /PR_NUMBER:/, 'the policy job does not tell the script which pull request to read');
});

test('a CI environment without a token is a failed read, never a missing label', async () => {
  const err = capture();
  const code = await runWithFreshLabels(
    { PR_BODY: 'Closes #1', PR_LABELS: '', PR_HEAD_REF: 'fix/one-line', PR_NUMBER: '99', GITHUB_REPOSITORY: 'owner/repo' },
    capture(),
    err,
    { fetchImpl: async () => { throw new Error('must not be reached without a token'); } },
  );

  assert.equal(code, 1, 'a gate that cannot read must not pass');
  assert.ok(!/no type:\* label/.test(err.text), 'a gate that could not read accused the author of a label it never saw');
  assert.match(err.text, /no GITHUB_TOKEN/, err.text);
});
