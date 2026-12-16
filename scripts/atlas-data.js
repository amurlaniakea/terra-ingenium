// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Extrae ATLAS_FEATURES de index.html (fuente de verdad) y lo convierte en
// colecciones GeoJSON por categoría. Lo usan scripts/export-geojson.js y los tests.
import fs from 'node:fs';
import vm from 'node:vm';

export const CATEGORY_FILES = {
  demography: 'data/demografia.geojson',
  ancient_arch: 'data/arquitectura-ingenieria.geojson',
  modern_eng: 'data/megaestructuras-cientificas.geojson',
  physical_geo: 'data/geografia-extrema.geojson',
};

export function extractFeatures(htmlPath = 'index.html') {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const fnStart = html.indexOf('function buildCircleCoords');
  const fnEnd = html.indexOf('\n    }\n', fnStart) + '\n    }\n'.length;
  const arrStart = html.indexOf('const ATLAS_FEATURES = [');
  const arrEnd = html.indexOf('\n    ];', arrStart) + '\n    ];'.length;
  if (fnStart < 0 || arrStart < 0 || arrEnd < arrStart) {
    throw new Error('No se encontró ATLAS_FEATURES o buildCircleCoords en ' + htmlPath);
  }
  const code = html.slice(fnStart, fnEnd) + '\n' + html.slice(arrStart, arrEnd) + '\nATLAS_FEATURES;';
  return vm.runInNewContext(code, {}, { timeout: 5000 });
}

export function extractRoutes(htmlPath = 'index.html') {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const start = html.indexOf('const ROUTES = [');
  const end = html.indexOf('\n    ];', start) + '\n    ];'.length;
  if (start < 0 || end < start) throw new Error('No se encontró ROUTES en ' + htmlPath);
  return vm.runInNewContext(html.slice(start, end) + '\nROUTES;', {}, { timeout: 5000 });
}

const round = (n) => Math.round(n * 1e5) / 1e5;
function roundCoords(c) {
  return typeof c === 'number' ? round(c) : c.map(roundCoords);
}

export function toGeoJSON(features) {
  const out = Object.fromEntries(Object.values(CATEGORY_FILES).map((f) => [f, []]));
  for (const f of features) {
    const file = CATEGORY_FILES[f.category];
    if (!file) throw new Error(`Categoría desconocida «${f.category}» en ${f.id}`);
    out[file].push({
      type: 'Feature',
      properties: {
        id: f.id,
        category: f.category,
        subcategory: f.subcategory,
        name: f.title.es,
        location: f.location.es,
        period: f.era.es,
        metric: f.metric ? f.metric.es : undefined,
        summary: f.desc.es,
        source: f.source,
        doi: f.doi && f.doi.trim() ? f.doi.trim() : undefined,
        view: { center: f.center, zoom: f.zoom }, // center = [lat, lon] (convención Leaflet)
        i18n: { name: f.title, location: f.location, period: f.era, metric: f.metric, summary: f.desc },
      },
      geometry: { type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates) },
    });
  }
  const result = {};
  for (const [file, feats] of Object.entries(out)) {
    result[file] = { type: 'FeatureCollection', features: JSON.parse(JSON.stringify(feats)) };
  }
  return result;
}

export function serialize(collection) {
  return JSON.stringify(collection, null, 2) + '\n';
}
