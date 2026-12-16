// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');

test('index.html tiene autoría y licencia', () => {
  assert.match(html, /Pedro Sordo Martínez/);
  assert.match(html, /AGPL-3\.0-or-later/);
});

test('no existe un segundo cargador GeoJSON que duplique las entidades del atlas', () => {
  assert.doesNotMatch(html, /loadTerraIngeiumGeoJSON/);
  assert.doesNotMatch(html, /fetch\(\s*file\s*\)/);
});
