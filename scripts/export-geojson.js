// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Uso: node scripts/export-geojson.js
// Regenera data/*.geojson a partir de ATLAS_FEATURES en index.html.
import fs from 'node:fs';
import { extractFeatures, toGeoJSON, serialize } from './atlas-data.js';

const collections = toGeoJSON(extractFeatures());
for (const [file, collection] of Object.entries(collections)) {
  fs.writeFileSync(file, serialize(collection));
  console.log(`${file}: ${collection.features.length} hitos`);
}
