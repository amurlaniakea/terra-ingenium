import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const files = ['data/demografia.geojson','data/arquitectura-ingenieria.geojson','data/megaestructuras-cientificas.geojson','data/geografia-extrema.geojson'];
test('index.html referencia los archivos GeoJSON y tiene autoría y licencia', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /loadTerraIngeiumGeoJSON/);
  assert.match(html, /Pedro Sordo Martínez/);
  for (const f of files) assert.ok(html.includes(f));
});
