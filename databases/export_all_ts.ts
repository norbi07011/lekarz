// Eksportuje wszystkie dane z plików TS do JSON
// Uruchom: npx tsx export_all_ts.ts

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import z data/
import { PATHOGENS, DISEASES } from '../data/medicalKnowledgeDB';
import { ACTIVE_COMPOUNDS, MEDICINAL_PLANTS } from '../data/naturalMedicineDB';

// Import z databases/
import { CHEMICAL_DATABASE } from './chemicalDatabase';
import { DRUGS_DATABASE, NATURAL_PRODUCTS_DATABASE, FULL_CHEMICAL_DATABASE } from './extendedDatabase';
import { cathinonesDatabase } from './cathinonesDatabase';

const outputDir = __dirname;

function exportToJson(data: any, filename: string, source: string) {
  let records: any[];
  
  if (Array.isArray(data)) {
    records = data.map((item: any) => ({ ...item, _source: source }));
  } else if (data && typeof data === 'object') {
    // Dla obiektów typu Record<string, T> lub obiektów z compounds
    if (data.compounds) {
      records = Object.values(data.compounds).map((item: any) => ({ ...item, _source: source }));
    } else {
      records = Object.values(data).map((item: any) => ({ ...item, _source: source }));
    }
  } else {
    console.log(`[SKIP] ${filename}: no data`);
    return 0;
  }
  
  const outputPath = path.join(outputDir, filename);
  fs.writeFileSync(outputPath, JSON.stringify(records, null, 2), 'utf-8');
  console.log(`[OK] ${filename}: ${records.length} records`);
  return records.length;
}

console.log('=== Exporting TypeScript data to JSON ===\n');

let total = 0;

// data/ exports
console.log('[data/medicalKnowledgeDB.ts]');
total += exportToJson(PATHOGENS, 'ts_pathogens.json', 'medicalKnowledgeDB');
total += exportToJson(DISEASES, 'ts_diseases.json', 'medicalKnowledgeDB');

console.log('\n[data/naturalMedicineDB.ts]');
total += exportToJson(ACTIVE_COMPOUNDS, 'ts_active_compounds.json', 'naturalMedicineDB');
if (MEDICINAL_PLANTS) {
  total += exportToJson(MEDICINAL_PLANTS, 'ts_medicinal_plants.json', 'naturalMedicineDB');
}

// databases/ exports
console.log('\n[databases/chemicalDatabase.ts]');
total += exportToJson(CHEMICAL_DATABASE, 'ts_chemical_database.json', 'chemicalDatabase');

console.log('\n[databases/extendedDatabase.ts]');
total += exportToJson(DRUGS_DATABASE, 'ts_drugs_database.json', 'extendedDatabase');
total += exportToJson(NATURAL_PRODUCTS_DATABASE, 'ts_natural_products.json', 'extendedDatabase');

console.log('\n[databases/cathinonesDatabase.ts]');
total += exportToJson(cathinonesDatabase, 'ts_cathinones.json', 'cathinonesDatabase');

console.log(`\n=== TOTAL: ${total} records exported ===`);
