// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CATEGORY_FILES, extractFeatures, toGeoJSON, serialize } from '../scripts/atlas-data.js';

const LANGS = ['es', 'fr', 'en'];
const GEOMETRIES = new Set(['Point', 'LineString', 'Polygon']);
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const all = Object.entries(CATEGORY_FILES).flatMap(([cat, file]) =>
  load(file).features.map((feature) => ({ cat, file, feature })));

function eachPosition(coords, fn) {
  if (typeof coords[0] === 'number') fn(coords);
  else coords.forEach((c) => eachPosition(c, fn));
}

test('cada archivo es una FeatureCollection con hitos', () => {
  for (const file of Object.values(CATEGORY_FILES)) {
    const fc = load(file);
    assert.equal(fc.type, 'FeatureCollection', file);
    assert.ok(Array.isArray(fc.features) && fc.features.length > 0, file);
  }
});

test('los ids son únicos en todo el atlas', () => {
  const ids = all.map((x) => x.feature.properties.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dup, []);
});

test('propiedades obligatorias, categoría coherente con el archivo e i18n ES/FR/EN', () => {
  for (const { cat, file, feature } of all) {
    const p = feature.properties;
    const where = `${file}:${p.id}`;
    for (const k of ['id', 'category', 'subcategory', 'name', 'location', 'period', 'summary', 'source']) {
      assert.ok(typeof p[k] === 'string' && p[k].trim() !== '', `${where}: falta ${k}`);
    }
    assert.equal(p.category, cat, `${where}: categoría distinta del archivo`);
    for (const k of ['name', 'location', 'period', 'summary']) {
      for (const l of LANGS) {
        assert.ok(typeof p.i18n?.[k]?.[l] === 'string' && p.i18n[k][l].trim() !== '', `${where}: falta i18n.${k}.${l}`);
      }
    }
    assert.ok(Array.isArray(p.view?.center) && p.view.center.length === 2, `${where}: view.center`);
    assert.ok(Number.isInteger(p.view.zoom) && p.view.zoom >= 1 && p.view.zoom <= 18, `${where}: view.zoom`);
  }
});

test('geometrías válidas y coordenadas [lon, lat] dentro de rango', () => {
  for (const { file, feature } of all) {
    const id = `${file}:${feature.properties.id}`;
    assert.ok(GEOMETRIES.has(feature.geometry.type), `${id}: geometría ${feature.geometry.type}`);
    let n = 0;
    eachPosition(feature.geometry.coordinates, ([lon, lat]) => {
      n++;
      assert.ok(lon >= -180 && lon <= 180, `${id}: lon ${lon}`);
      assert.ok(lat >= -90 && lat <= 90, `${id}: lat ${lat}`);
    });
    assert.ok(n > 0, id);
    if (feature.geometry.type === 'Polygon') {
      const ring = feature.geometry.coordinates[0];
      assert.deepEqual(ring[0], ring[ring.length - 1], `${id}: anillo sin cerrar`);
    }
  }
});

test('el DOI, si existe, tiene formato válido', () => {
  for (const { feature } of all) {
    const { doi, id } = feature.properties;
    if (doi !== undefined) assert.match(doi, /^10\.\d{4,9}\/\S+$/, id);
  }
});

test('data/*.geojson está sincronizado con ATLAS_FEATURES (ejecuta: node scripts/export-geojson.js)', () => {
  const features = extractFeatures();
  const expected = toGeoJSON(features);
  for (const [file, collection] of Object.entries(expected)) {
    assert.equal(fs.readFileSync(file, 'utf8'), serialize(collection), `${file} desincronizado`);
  }
  const total = Object.values(expected).reduce((n, c) => n + c.features.length, 0);
  assert.equal(total, features.length);
});

test('no hay archivos .geojson huérfanos en data/', () => {
  const known = new Set(Object.values(CATEGORY_FILES).map((f) => f.replace('data/', '')));
  const found = fs.readdirSync('data').filter((f) => f.endsWith('.geojson'));
  assert.deepEqual(found.sort(), [...known].sort());
});
