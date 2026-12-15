import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('index.html y licencia oficial AGPLv3 existen', () => {
  assert.equal(fs.existsSync('index.html'), true);
  const lic = fs.readFileSync('LICENSE', 'utf8');
  assert.match(lic, /GNU AFFERO GENERAL PUBLIC LICENSE/);
});
