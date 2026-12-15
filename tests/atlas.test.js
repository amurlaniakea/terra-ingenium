import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('index.html y licencia existen', () => {
  assert.equal(fs.existsSync('index.html'), true);
  assert.equal(fs.existsSync('LICENSE'), true);
  const lic = fs.readFileSync('LICENSE', 'utf8');
  assert.match(lic, /AGPL-3\.0-or-later/);
});
