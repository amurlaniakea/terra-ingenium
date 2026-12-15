import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const files = ['data/demografia.geojson','data/arquitectura-ingenieria.geojson','data/megaestructuras-cientificas.geojson','data/geografia-extrema.geojson'];
test('archivos GeoJSON válidos y con coordenadas', () => {
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(data.type, 'FeatureCollection');
    assert.ok(Array.isArray(data.features) && data.features.length >= 2);
    for (const f of data.features) {
      assert.equal(f.geometry.type, 'Point');
      assert.equal(f.geometry.coordinates.length, 2);
      assert.ok(f.properties.name && f.properties.country);
    }
  }
});
