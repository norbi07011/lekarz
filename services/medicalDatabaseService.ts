/**
 * Serwis do ładowania baz danych medycznych
 * Pobiera dane z plików JSON w folderze databases/medical/
 */

// Typy dla baz danych
export interface InfectiousDisease {
  name: string;
  nameEN: string;
  icd10?: string;
  pathogens: string[];
  symptoms: string[];
  transmission?: string;
  incubation?: string;
  diagnosis: string[];
  treatment: {
    firstLine?: string[];
    secondLine?: string[];
    duration?: string;
    protocol?: string;
    notes?: string;
    [key: string]: any;
  };
  naturalRemedies: {
    name: string;
    mechanism: string;
    evidence: string;
    dosage?: string;
  }[];
  curability: 'curable' | 'manageable' | 'incurable';
  prevention?: string[];
  warning?: string;
  notes?: string;
  [key: string]: any;
}

export interface NaturalAntimicrobial {
  name: string;
  source: string;
  activeCompounds?: string[];
  spectrum: {
    bacteria?: string[];
    fungi?: string[];
    viruses?: string[];
    parasites?: string[];
    biofilms?: string[];
  };
  mechanism: string;
  MIC?: string;
  dosage: string;
  evidence: string;
  synergy?: string | string[];
  sideEffects?: string[];
  notes?: string;
}

export interface HumanPathogen {
  nameLatin: string;
  namePL: string;
  type: 'bacteria' | 'virus' | 'fungus' | 'parasite';
  taxId?: string;
  source: string;
}

export interface FDADrug {
  brandName: string;
  genericName?: string;
  activeIngredients: string[];
  route?: string;
  dosageForm?: string;
  marketingStatus?: string;
  manufacturerName?: string;
  substanceName?: string[];
  pharmClass?: string[];
}

export interface ICD10Code {
  code: string;
  name: string;
}

export interface Antibiotic {
  name: string;
  cid?: number;
  iupacName?: string;
  formula?: string;
  smiles?: string;
  mw?: number;
  class?: string;
  source: string;
}

export interface ClinicalTrial {
  nctId: string;
  title: string;
  status: string;
  conditions: string[];
  interventions: string[];
}

export interface Symptom {
  name: string;
  nameEN: string;
  category: string;
  associatedWith: string[];
}

// Cache dla załadowanych danych
const dataCache: Record<string, any> = {};

// Ścieżka bazowa do baz danych
const BASE_PATH = '/databases/medical';

/**
 * Ładuje plik JSON z bazy danych
 */
async function loadDatabase<T>(filename: string): Promise<T | null> {
  // Sprawdź cache
  if (dataCache[filename]) {
    return dataCache[filename] as T;
  }

  try {
    const response = await fetch(`${BASE_PATH}/${filename}`);
    if (!response.ok) {
      console.warn(`Could not load ${filename}:`, response.status);
      return null;
    }
    const data = await response.json();
    dataCache[filename] = data;
    return data as T;
  } catch (error) {
    console.warn(`Error loading ${filename}:`, error);
    return null;
  }
}

/**
 * Pobiera choroby zakaźne z pełnymi danymi o leczeniu
 */
export async function getInfectiousDiseases(): Promise<Record<string, InfectiousDisease>> {
  const data = await loadDatabase<{ diseases: Record<string, InfectiousDisease> }>('infectious_diseases.json');
  return data?.diseases || {};
}

/**
 * Pobiera naturalne środki przeciwzakaźne
 */
export async function getNaturalAntimicrobials(): Promise<Record<string, NaturalAntimicrobial>> {
  const data = await loadDatabase<{ antimicrobials: Record<string, NaturalAntimicrobial> }>('natural_antimicrobials.json');
  return data?.antimicrobials || {};
}

/**
 * Pobiera listę ludzkich patogenów
 */
export async function getHumanPathogens(): Promise<HumanPathogen[]> {
  const data = await loadDatabase<{ pathogens: HumanPathogen[] }>('human_pathogens.json');
  return data?.pathogens || [];
}

/**
 * Pobiera leki z FDA
 */
export async function getFDADrugs(): Promise<FDADrug[]> {
  const data = await loadDatabase<{ drugs: FDADrug[] }>('fda_drugs_full.json');
  return data?.drugs || [];
}

/**
 * Pobiera kody ICD-10
 */
export async function getICD10Codes(): Promise<ICD10Code[]> {
  const data = await loadDatabase<{ codes: ICD10Code[] }>('icd10_full.json');
  return data?.codes || [];
}

/**
 * Pobiera antybiotyki
 */
export async function getAntibiotics(): Promise<Antibiotic[]> {
  const data = await loadDatabase<{ antibiotics: Antibiotic[] }>('antibiotics_full.json');
  return data?.antibiotics || [];
}

/**
 * Pobiera badania kliniczne
 */
export async function getClinicalTrials(): Promise<ClinicalTrial[]> {
  const data = await loadDatabase<{ trials: ClinicalTrial[] }>('clinical_trials_full.json');
  return data?.trials || [];
}

/**
 * Pobiera objawy chorób
 */
export async function getSymptoms(): Promise<Symptom[]> {
  const data = await loadDatabase<{ symptoms: Symptom[] }>('symptoms.json');
  return data?.symptoms || [];
}

/**
 * Pobiera podsumowanie baz danych
 */
export async function getDatabaseSummary(): Promise<{
  total: number;
  databases: Record<string, number>;
}> {
  const data = await loadDatabase<any>('summary.json');
  return data || { total: 0, databases: {} };
}

/**
 * Wyszukuje choroby po nazwie lub objawach
 */
export async function searchDiseases(query: string): Promise<InfectiousDisease[]> {
  const diseases = await getInfectiousDiseases();
  const q = query.toLowerCase();
  
  return Object.values(diseases).filter(d =>
    d.name.toLowerCase().includes(q) ||
    d.nameEN.toLowerCase().includes(q) ||
    d.symptoms.some(s => s.toLowerCase().includes(q)) ||
    d.pathogens.some(p => p.toLowerCase().includes(q))
  );
}

/**
 * Znajduje środki przeciwzakaźne skuteczne na dany patogen
 */
export async function findAntimicrobialsForPathogen(pathogen: string): Promise<NaturalAntimicrobial[]> {
  const antimicrobials = await getNaturalAntimicrobials();
  const p = pathogen.toLowerCase();
  
  return Object.values(antimicrobials).filter(a => {
    const allTargets = [
      ...(a.spectrum.bacteria || []),
      ...(a.spectrum.fungi || []),
      ...(a.spectrum.viruses || []),
      ...(a.spectrum.parasites || [])
    ];
    return allTargets.some(t => t.toLowerCase().includes(p));
  });
}

/**
 * Znajduje patogeny danego typu
 */
export async function findPathogensByType(type: 'bacteria' | 'virus' | 'fungus' | 'parasite'): Promise<HumanPathogen[]> {
  const pathogens = await getHumanPathogens();
  return pathogens.filter(p => p.type === type);
}

/**
 * Wyszukuje leki FDA po nazwie
 */
export async function searchFDADrugs(query: string): Promise<FDADrug[]> {
  const drugs = await getFDADrugs();
  const q = query.toLowerCase();
  
  return drugs.filter(d =>
    d.brandName?.toLowerCase().includes(q) ||
    d.genericName?.toLowerCase().includes(q) ||
    d.activeIngredients?.some(ai => ai.toLowerCase().includes(q))
  ).slice(0, 100); // Limit wyników
}

/**
 * Wyszukuje kody ICD-10
 */
export async function searchICD10(query: string): Promise<ICD10Code[]> {
  const codes = await getICD10Codes();
  const q = query.toLowerCase();
  
  return codes.filter(c =>
    c.code.toLowerCase().includes(q) ||
    c.name.toLowerCase().includes(q)
  ).slice(0, 100);
}

// Eksportuj stałe ze statystykami
export const DATABASE_STATS = {
  totalRecords: 174639,
  chemicalCompounds: 115321,
  medicalRecords: 59318,
  sources: [
    'FDA OpenData',
    'RxNorm',
    'ICD-10-CM', 
    'PubChem',
    'ChEMBL',
    'NCBI Taxonomy',
    'ClinicalTrials.gov',
    'Medical Literature'
  ]
};
