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

test('el repositorio incluye los archivos de higiene exigidos', () => {
  for (const f of ['LICENSE', 'CITATION.cff', '.gitignore', '.nojekyll', '.github/workflows/ci.yml', '.github/workflows/pages.yml']) {
    assert.ok(fs.existsSync(f), `falta ${f}`);
  }
  assert.match(fs.readFileSync('.github/workflows/pages.yml', 'utf8'), /needs:\s*test/);
});

test('no se usa Wikimedia Maps como proveedor de teselas', () => {
  assert.doesNotMatch(html, /maps\.wikimedia\.org/);
});

test('Tailwind y Leaflet se sirven desde el repositorio, sin CDN de scripts', () => {
  assert.doesNotMatch(html, /cdn\.tailwindcss\.com|unpkg\.com/);
  for (const f of ['css/tailwind.css', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/leaflet/LICENSE']) {
    assert.ok(fs.existsSync(f), `falta ${f}`);
  }
  const pages = fs.readFileSync('.github/workflows/pages.yml', 'utf8');
  assert.match(pages, /cp -r index\.html data css vendor/);
});

test('las plantillas HTML con datos del atlas escapan el texto (esc)', () => {
  assert.match(html, /function esc\(value\)/);
  assert.doesNotMatch(html, /\$\{(feat|m)\.(title|location|metric|era)\[currentLang\]\}/);
  assert.doesNotMatch(html, /\('\$\{(feat|m)\.id\}'/);
});
