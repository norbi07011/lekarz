/**
 * SERWIS DO ŁADOWANIA POBRANYCH BAZ DANYCH CHEMICZNYCH
 * 
 * Ładuje pliki JSON z foldera databases/ i udostępnia jako API
 */

export interface ExternalCompound {
  id: string;
  chemblId?: string;
  cid?: number;
  name: string;
  iupacName?: string;
  formula: string;
  smiles: string;
  molecularWeight?: number;
  logP?: number;
  tpsa?: number;
  hbd?: number;  // hydrogen bond donors
  hba?: number;  // hydrogen bond acceptors
  inchi?: string;
  inchiKey?: string;
  maxPhase?: number;  // 4 = approved drug
  moleculeType?: string;
  source: 'chembl' | 'pubchem' | 'coconut' | 'local';
}

interface DatabaseFile {
  compounds?: ExternalCompound[];
  drugs?: ExternalCompound[];
  count: number;
  source: string;
}

// Cache dla załadowanych baz
const loadedDatabases: Map<string, ExternalCompound[]> = new Map();
let isLoading = false;
let loadPromise: Promise<void> | null = null;

/**
 * PEŁNA LISTA WSZYSTKICH PLIKÓW JSON (180,000+ rekordów!)
 * Ładowane w kolejności wielkości - największe najpierw
 */
const DATABASE_FILES = [
  // DUŻE BAZY ChEMBL (160,000+ rekordów)
  '/databases/chembl_100k.json',           // 100,000 związków bioaktywnych
  '/databases/chembl_bioactive_50k.json',  // 50,000 związków
  '/databases/chembl_bioactive.json',      // 10,000 związków
  '/databases/chembl_all_drugs.json',      // ~4,000 zatwierdzonych leków
  '/databases/chembl_drugs.json',          // 1,000 leków
  
  // PubChem (~10,000+ rekordów)
  '/databases/pubchem_10k.json',           // 9,900 związków
  '/databases/pubchem_extended.json',      // 1,074 związków
  '/databases/pubchem_common.json',        // 316 popularnych
  '/databases/pubchem_compounds.json',     // 12 podstawowych
  
  // Leki psychoaktywne / CNS
  '/databases/MEGA_psychoactive_database.json',  // 990 rekordów
  '/databases/pharmacology_classes_full.json',   // 864 klas
  '/databases/psychoactive_complete.json',       // 139
  '/databases/psychoactive_additional.json',     // 122
  '/databases/psychoactive_extended_1.json',     // 110
  '/databases/psychoactive_extended_2.json',     // 109
  '/databases/psychoactive_extended_3.json',     // 106
  '/databases/psychoactive_extended_4.json',     // 113
  '/databases/psychoactive_extended_5.json',     // 88
  '/databases/psychoactive_extended_6.json',     // 97
  '/databases/psychoactive_extended_7.json',     // 113
  '/databases/psychoactive_extended_8.json',     // 99
  '/databases/psychoactive_compounds.json',      // 97
  '/databases/psychoactive_missing_categories.json', // 96
  '/databases/psychoactive_natural_and_new.json', // 82
  '/databases/cns_drugs_complete.json',          // 99 leków CNS
  
  // Inne bazy
  '/databases/therapeutic_compounds.json',       // 111
  '/databases/drugbank_open.json',               // 370 z DrugBank
  '/databases/dea_scheduled_substances.json',    // 77 substancji kontrolowanych
  '/databases/receptor_bindings_complete.json',  // 69 wiązań receptorowych
  '/databases/binding_db_extended.json',         // 58 wiązań
  '/databases/drug_interactions_extended.json',  // 32 interakcji
  '/databases/binding_db_sample.json',           // 20
  '/databases/drug_interactions.json',           // 20
  '/databases/natural_products_extended.json',   // 20
  '/databases/herbal_extended.json',             // 19
  '/databases/reactions_database.json',          // 19 reakcji
  '/databases/receptor_bindings_full.json',      // 18
  '/databases/enzyme_database_extended.json',    // 16
  '/databases/toxicity_data.json',               // 15
  '/databases/enzyme_database.json',             // 14
];

/**
 * Ładuje wszystkie dostępne bazy danych
 */
export async function loadAllDatabases(): Promise<void> {
  if (loadPromise) return loadPromise;
  if (loadedDatabases.size > 0) return;
  
  isLoading = true;
  
  loadPromise = (async () => {
    console.log('🧪 Ładowanie baz danych chemicznych...');
    
    for (const file of DATABASE_FILES) {
      try {
        const response = await fetch(file);
        if (!response.ok) {
          console.warn(`⚠ Nie znaleziono: ${file}`);
          continue;
        }
        
        const data: DatabaseFile = await response.json();
        const compounds = data.compounds || data.drugs || [];
        
        if (compounds.length > 0) {
          loadedDatabases.set(file, compounds);
          console.log(`✓ Załadowano ${compounds.length.toLocaleString()} z ${file}`);
        }
      } catch (err) {
        console.warn(`⚠ Błąd ładowania ${file}:`, err);
      }
    }
    
    console.log(`📊 Łącznie załadowano ${getTotalCount().toLocaleString()} związków`);
    isLoading = false;
  })();
  
  return loadPromise;
}

/**
 * Zwraca łączną liczbę załadowanych związków
 */
export function getTotalCount(): number {
  let total = 0;
  loadedDatabases.forEach(compounds => {
    total += compounds.length;
  });
  return total;
}

/**
 * Sprawdza czy bazy są załadowane
 */
export function isDatabaseLoaded(): boolean {
  return loadedDatabases.size > 0 && !isLoading;
}

/**
 * Wyszukuje związki po nazwie, formule lub SMILES
 */
export function searchExternalCompounds(
  query: string,
  options: {
    limit?: number;
    onlyApprovedDrugs?: boolean;
    source?: 'chembl' | 'pubchem' | 'all';
  } = {}
): ExternalCompound[] {
  const { limit = 100, onlyApprovedDrugs = false, source = 'all' } = options;
  const q = query.toLowerCase().trim();
  
  if (q.length < 2) return [];
  
  const results: ExternalCompound[] = [];
  
  loadedDatabases.forEach((compounds, file) => {
    if (source !== 'all') {
      if (source === 'chembl' && !file.includes('chembl')) return;
      if (source === 'pubchem' && !file.includes('pubchem')) return;
    }
    
    for (const compound of compounds) {
      if (results.length >= limit) break;
      
      // Filtruj tylko zatwierdzone leki
      if (onlyApprovedDrugs && compound.maxPhase !== 4) continue;
      
      // Szukaj w nazwie, formule, SMILES
      const matchName = compound.name?.toLowerCase().includes(q);
      const matchIupac = compound.iupacName?.toLowerCase().includes(q);
      const matchFormula = compound.formula?.toLowerCase() === q;
      const matchSmiles = compound.smiles?.toLowerCase().includes(q);
      const matchChembl = compound.chemblId?.toLowerCase().includes(q);
      
      if (matchName || matchIupac || matchFormula || matchSmiles || matchChembl) {
        results.push(compound);
      }
    }
  });
  
  // Sortuj - leki zatwierdzone na górze
  results.sort((a, b) => {
    if (a.maxPhase === 4 && b.maxPhase !== 4) return -1;
    if (b.maxPhase === 4 && a.maxPhase !== 4) return 1;
    // Potem po zgodności nazwy
    const aExact = a.name?.toLowerCase() === q;
    const bExact = b.name?.toLowerCase() === q;
    if (aExact && !bExact) return -1;
    if (bExact && !aExact) return 1;
    return 0;
  });
  
  return results.slice(0, limit);
}

/**
 * Pobiera wszystkie zatwierdzone leki (max_phase = 4)
 */
export function getApprovedDrugs(limit: number = 1000): ExternalCompound[] {
  const drugs: ExternalCompound[] = [];
  
  loadedDatabases.forEach(compounds => {
    for (const compound of compounds) {
      if (compound.maxPhase === 4) {
        drugs.push(compound);
      }
    }
  });
  
  return drugs.slice(0, limit);
}

/**
 * Pobiera statystyki baz danych
 */
export function getDatabaseStats(): {
  totalCompounds: number;
  approvedDrugs: number;
  chemblCompounds: number;
  pubchemCompounds: number;
  loadedFiles: string[];
} {
  let totalCompounds = 0;
  let approvedDrugs = 0;
  let chemblCompounds = 0;
  let pubchemCompounds = 0;
  const loadedFiles: string[] = [];
  
  loadedDatabases.forEach((compounds, file) => {
    loadedFiles.push(file);
    totalCompounds += compounds.length;
    
    if (file.includes('chembl')) {
      chemblCompounds += compounds.length;
    }
    if (file.includes('pubchem')) {
      pubchemCompounds += compounds.length;
    }
    
    for (const c of compounds) {
      if (c.maxPhase === 4) approvedDrugs++;
    }
  });
  
  return {
    totalCompounds,
    approvedDrugs,
    chemblCompounds,
    pubchemCompounds,
    loadedFiles
  };
}

/**
 * Pobiera losowe związki (do eksploracji)
 */
export function getRandomCompounds(count: number = 20): ExternalCompound[] {
  const allCompounds: ExternalCompound[] = [];
  
  loadedDatabases.forEach(compounds => {
    allCompounds.push(...compounds);
  });
  
  // Fisher-Yates shuffle na kopii
  const shuffled = [...allCompounds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled.slice(0, count);
}

/**
 * Pobiera związek po ID
 */
export function getCompoundById(id: string): ExternalCompound | null {
  for (const [, compounds] of loadedDatabases) {
    const found = compounds.find(c => c.id === id || c.chemblId === id);
    if (found) return found;
  }
  return null;
}
