import assert from 'node:assert/strict';
import test from 'node:test';

import { REQUIRED_SECTIONS } from '../src/lib/required.js';

/** @param {string} name */
function designMatcher(name) {
  const section = REQUIRED_SECTIONS.design.find((candidate) => candidate.name === name);
  assert.ok(section, `the design contract has no section named ${name}`);
  return section.match;
}

test('the must-have coverage section accepts the plural form the brief itself uses', () => {
  const match = designMatcher('Must-have coverage');
  assert.equal(match('Must-haves coverage'), true);
  assert.equal(match('Must-haves to component map'), true);
  assert.equal(match('Must-have to component map'), true);
});

test('every required design section is a bolded item in the design reference', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(new URL('../skill/references/02-design.md', import.meta.url), 'utf8');
  const fields = text.split(/^## /m).find((block) => block.startsWith('Required fields'));
  assert.ok(fields, 'skill/references/02-design.md has no "Required fields" section');
  const named = new Set([...fields.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1].trim()));
  const missing = REQUIRED_SECTIONS.design
    .map((requirement) => requirement.name)
    .filter((name) => !named.has(name));
  assert.deepEqual(
    missing,
    [],
    `skill/references/02-design.md does not list these required sections as bolded items: ${missing.join(', ')}`,
  );
});

test('every template ships a section for every requirement its phase declares', async () => {
  const { readFileSync } = await import('node:fs');
  const { sections } = await import('../src/lib/markdown.js');
  const templates = { problem: 'brief.md', design: 'design.md', estimate: 'estimate.md', proposal: 'proposal.md' };
  for (const [phase, name] of Object.entries(templates)) {
    const text = readFileSync(new URL(`../skill/templates/${name}`, import.meta.url), 'utf8');
    const headings = sections(text).map((entry) => entry.title);
    for (const requirement of REQUIRED_SECTIONS[phase]) {
      assert.ok(
        headings.some((title) => requirement.match(title)),
        `skill/templates/${name} has no heading for the required section "${requirement.name}"`,
      );
    }
  }
});
