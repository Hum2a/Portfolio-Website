import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import Ajv from 'ajv';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function compile(schemaPath) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  const schema = JSON.parse(readFileSync(join(root, schemaPath), 'utf8'));
  return ajv.compile(schema);
}

test('projects.json matches schemas/projects.schema.json', () => {
  const validate = compile('schemas/projects.schema.json');
  const data = JSON.parse(readFileSync(join(root, 'src/config/projects.json'), 'utf8'));
  const ok = validate(data);
  assert.equal(
    ok,
    true,
    JSON.stringify(validate.errors?.slice(0, 8), null, 2)
  );
});

test('portfolio template matches schemas/portfolio-entry.schema.json', () => {
  const validate = compile('schemas/portfolio-entry.schema.json');
  const data = JSON.parse(readFileSync(join(root, 'templates/portfolio.json'), 'utf8'));
  const ok = validate(data);
  assert.equal(ok, true, JSON.stringify(validate.errors, null, 2));
});

test('catalogue schema rejects a project with no id', () => {
  const validate = compile('schemas/projects.schema.json');
  const ok = validate({
    projects: [{ name: 'Missing', route: '/missing', tags: ['TypeScript'], visible: true }],
  });
  assert.equal(ok, false);
});
