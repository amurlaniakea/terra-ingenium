// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { extractFeatures, extractRoutes } from '../scripts/atlas-data.js';

const LANGS = ['es', 'fr', 'en'];
const routes = extractRoutes();
const ids = new Set(extractFeatures().map((f) => f.id));
const filled = (o) => LANGS.every((l) => typeof o?.[l] === 'string' && o[l].trim() !== '');

test('hay rutas didácticas con ids únicos', () => {
  assert.ok(routes.length >= 2);
  const rid = routes.map((r) => r.id);
  assert.equal(new Set(rid).size, rid.length);
});

test('cada ruta tiene título y resumen en ES/FR/EN y al menos 3 paradas', () => {
  for (const r of routes) {
    assert.ok(filled(r.title), `${r.id}: título`);
    assert.ok(filled(r.summary), `${r.id}: resumen`);
    assert.ok(r.steps.length >= 3, `${r.id}: pocas paradas`);
  }
});

test('las paradas apuntan a hitos existentes, sin repetir consecutivos, con texto trilingüe', () => {
  for (const r of routes) {
    r.steps.forEach((s, i) => {
      assert.ok(ids.has(s.id), `${r.id}: el hito «${s.id}» no existe`);
      assert.ok(filled(s.text), `${r.id}/${s.id}: falta texto en algún idioma`);
      if (i > 0) assert.notEqual(s.id, r.steps[i - 1].id, `${r.id}: parada repetida`);
    });
  }
});

test('la interfaz de rutas tiene sus textos i18n en los tres idiomas', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const key of ['routesBtn', 'routesBtnShort', 'routesIntro', 'routeStops', 'routeStep', 'routePrev', 'routeNext', 'routeFinish', 'routeBack', 'routeClose', 'routeOpenDossier']) {
    assert.equal(html.split(`${key}:`).length - 1, 3, `i18n «${key}» debe estar en es, fr y en`);
  }
  assert.match(html, /id="routes-btn"/);
  assert.match(html, /id="routes-panel"/);
});
