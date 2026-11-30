/**
 * PubChem API Service
 * Dostęp do 100+ milionów związków chemicznych
 * https://pubchem.ncbi.nlm.nih.gov/
 */

// ═══════════════════════════════════════════════════════════════
// 🔤 SŁOWNIK POLSKO-ANGIELSKI DLA PUBCHEM
// PubChem używa angielskich nazw - musimy tłumaczyć!
// ═══════════════════════════════════════════════════════════════
const POLISH_TO_ENGLISH: Record<string, string> = {
  // NARKOTYKI I SUBSTANCJE KONTROLOWANE
  'kokaina': 'cocaine',
  'heroina': 'heroin',
  'morfina': 'morphine',
  'kodeina': 'codeine',
  'fentanyl': 'fentanyl',
  'metadon': 'methadone',
  'oksykodon': 'oxycodone',
  'hydrokodon': 'hydrocodone',
  'tramadol': 'tramadol',
  'buprenorfina': 'buprenorphine',
  'metamfetamina': 'methamphetamine',
  'amfetamina': 'amphetamine',
  'mdma': 'MDMA',
  'ecstasy': 'MDMA',
  'ekstazy': 'MDMA',
  'lsd': 'LSD',
  'meskalina': 'mescaline',
  'psylocybina': 'psilocybin',
  'dmt': 'DMT',
  'ketamina': 'ketamine',
  'ghb': 'GHB',
  'marihuana': 'THC',
  'thc': 'THC',
  'cbd': 'cannabidiol',
  'kannabidiol': 'cannabidiol',
  
  // LEKI PSYCHOTROPOWE
  'diazepam': 'diazepam',
  'alprazolam': 'alprazolam',
  'klonazepam': 'clonazepam',
  'lorazepam': 'lorazepam',
  'zolpidem': 'zolpidem',
  'fluoksetyna': 'fluoxetine',
  'sertralina': 'sertraline',
  'escitalopram': 'escitalopram',
  'wenlafaksyna': 'venlafaxine',
  'mirtazapina': 'mirtazapine',
  'kwetiapina': 'quetiapine',
  'olanzapina': 'olanzapine',
  'risperidon': 'risperidone',
  'aripiprazol': 'aripiprazole',
  'lit': 'lithium carbonate',
  'karbamazepina': 'carbamazepine',
  'walproinian': 'valproic acid',
  
  // TRUCIZNY
  'cyjanek': 'cyanide',
  'cyjanek potasu': 'potassium cyanide',
  'cyjanek sodu': 'sodium cyanide',
  'arsen': 'arsenic',
  'arsenian': 'arsenic trioxide',
  'rtęć': 'mercury',
  'ołów': 'lead',
  'tal': 'thallium',
  'ricyna': 'ricin',
  'strychnina': 'strychnine',
  'nikotyna': 'nicotine',
  'atropina': 'atropine',
  'sarin': 'sarin',
  'vx': 'VX',
  'nowiczok': 'Novichok',
  
  // LEKI POPULARNE
  'paracetamol': 'acetaminophen',
  'ibuprofen': 'ibuprofen',
  'aspiryna': 'aspirin',
  'kwas acetylosalicylowy': 'aspirin',
  'diklofenak': 'diclofenac',
  'naproksen': 'naproxen',
  'omeprazol': 'omeprazole',
  'pantoprazol': 'pantoprazole',
  'metformina': 'metformin',
  'insulina': 'insulin',
  'atorwastatyna': 'atorvastatin',
  'simwastatyna': 'simvastatin',
  'amlodypina': 'amlodipine',
  'lizynopryl': 'lisinopril',
  'metoprolol': 'metoprolol',
  'warfaryna': 'warfarin',
  'klopidogrel': 'clopidogrel',
  'heparyna': 'heparin',
  'amoksycylina': 'amoxicillin',
  'azytromycyna': 'azithromycin',
  'ciprofloksacyna': 'ciprofloxacin',
  'doksycyklina': 'doxycycline',
  'penicylina': 'penicillin',
  'lewotyroksyna': 'levothyroxine',
  'prednizon': 'prednisone',
  'hydrokortyzon': 'hydrocortisone',
  'deksametazon': 'dexamethasone',
  'adrenalina': 'epinephrine',
  'noradrenalina': 'norepinephrine',
  'dopamina': 'dopamine',
  'serotonina': 'serotonin',
  
  // ZWIĄZKI CHEMICZNE
  'kwas siarkowy': 'sulfuric acid',
  'kwas solny': 'hydrochloric acid',
  'kwas azotowy': 'nitric acid',
  'kwas octowy': 'acetic acid',
  'kwas cytrynowy': 'citric acid',
  'kwas askorbinowy': 'ascorbic acid',
  'wodorotlenek sodu': 'sodium hydroxide',
  'wodorotlenek potasu': 'potassium hydroxide',
  'chlorek sodu': 'sodium chloride',
  'chlorek potasu': 'potassium chloride',
  'amoniak': 'ammonia',
  'mocznik': 'urea',
  'glukoza': 'glucose',
  'fruktoza': 'fructose',
  'sacharoza': 'sucrose',
  'etanol': 'ethanol',
  'metanol': 'methanol',
  'aceton': 'acetone',
  'benzen': 'benzene',
  'toluen': 'toluene',
  'ksylen': 'xylene',
  'chloroform': 'chloroform',
  'eter': 'diethyl ether',
  'formaldehyd': 'formaldehyde',
  'gliceryna': 'glycerol',
  'glicerol': 'glycerol',
  'kofeina': 'caffeine',
  'teina': 'caffeine',
  'tauryna': 'taurine',
  'kreatyna': 'creatine',
  'cholesterol': 'cholesterol',
  'testosteron': 'testosterone',
  'estrogen': 'estradiol',
  'progesteron': 'progesterone',
  'kortyzol': 'cortisol',
  'melatonina': 'melatonin',
  
  // WITAMINY
  'witamina a': 'retinol',
  'witamina b1': 'thiamine',
  'witamina b2': 'riboflavin',
  'witamina b3': 'niacin',
  'witamina b6': 'pyridoxine',
  'witamina b12': 'cyanocobalamin',
  'witamina c': 'ascorbic acid',
  'witamina d': 'cholecalciferol',
  'witamina e': 'tocopherol',
  'witamina k': 'phylloquinone',
  
  // SUBSTANCJE NATURALNE
  'kapsaicyna': 'capsaicin',
  'kurkumina': 'curcumin',
  'resweratrol': 'resveratrol',
  'kwercetyna': 'quercetin',
  'teobromina': 'theobromine',
  'teofilina': 'theophylline',
  'mentol': 'menthol',
  'eugenol': 'eugenol',
  'limonen': 'limonene',
  'kamfora': 'camphor',
};

/**
 * Tłumaczy polską nazwę na angielską dla PubChem
 */
function translateToEnglish(polishName: string): string {
  const lower = polishName.toLowerCase().trim();
  
  // Sprawdź dokładne dopasowanie
  if (POLISH_TO_ENGLISH[lower]) {
    console.log(`🔤 Tłumaczenie: "${polishName}" → "${POLISH_TO_ENGLISH[lower]}"`);
    return POLISH_TO_ENGLISH[lower];
  }
  
  // Sprawdź częściowe dopasowanie
  for (const [polish, english] of Object.entries(POLISH_TO_ENGLISH)) {
    if (lower.includes(polish) || polish.includes(lower)) {
      console.log(`🔤 Tłumaczenie (częściowe): "${polishName}" → "${english}"`);
      return english;
    }
  }
  
  // Nie znaleziono - zwróć oryginał
  return polishName;
}

export interface PubChemCompound {
  CID: number;
  MolecularFormula: string;
  MolecularWeight: number;
  IUPACName: string;
  CanonicalSMILES: string;
  IsomericSMILES?: string;
  InChI?: string;
  InChIKey?: string;
  XLogP?: number;
  ExactMass?: number;
  MonoisotopicMass?: number;
  TPSA?: number;
  Complexity?: number;
  HBondDonorCount?: number;
  HBondAcceptorCount?: number;
  RotatableBondCount?: number;
  HeavyAtomCount?: number;
}

export interface PubChemSynonyms {
  CID: number;
  Synonym: string[];
}

export class PubChemService {
  private baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';

  /**
   * Wyszukaj związek po nazwie (z automatycznym tłumaczeniem PL→EN)
   */
  async searchByName(name: string): Promise<PubChemCompound | null> {
    // 🔤 AUTOMATYCZNE TŁUMACZENIE POLSKICH NAZW!
    const englishName = translateToEnglish(name);
    
    try {
      const properties = [
        'MolecularFormula',
        'MolecularWeight', 
        'IUPACName',
        'CanonicalSMILES',
        'IsomericSMILES',
        'InChI',
        'InChIKey',
        'XLogP',
        'ExactMass',
        'TPSA',
        'Complexity',
        'HBondDonorCount',
        'HBondAcceptorCount',
        'RotatableBondCount',
        'HeavyAtomCount'
      ].join(',');

      const response = await fetch(
        `${this.baseUrl}/compound/name/${encodeURIComponent(englishName)}/property/${properties}/JSON`
      );

      if (!response.ok) {
        // Jeśli przetłumaczona nazwa nie działa, spróbuj oryginału
        if (englishName !== name) {
          console.log(`PubChem: Próbuję oryginalną nazwę "${name}"...`);
          const retryResponse = await fetch(
            `${this.baseUrl}/compound/name/${encodeURIComponent(name)}/property/${properties}/JSON`
          );
          if (retryResponse.ok) {
            const data = await retryResponse.json();
            return data.PropertyTable?.Properties?.[0] || null;
          }
        }
        console.log(`PubChem: Nie znaleziono "${name}" (ani "${englishName}")`);
        return null;
      }

      const data = await response.json();
      return data.PropertyTable?.Properties?.[0] || null;
    } catch (error) {
      console.error('PubChem API error:', error);
      return null;
    }
  }

  /**
   * Wyszukaj związek po SMILES
   */
  async searchBySmiles(smiles: string): Promise<PubChemCompound | null> {
    try {
      const properties = 'MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES,XLogP,TPSA';
      const response = await fetch(
        `${this.baseUrl}/compound/smiles/${encodeURIComponent(smiles)}/property/${properties}/JSON`
      );

      if (!response.ok) return null;
      const data = await response.json();
      return data.PropertyTable?.Properties?.[0] || null;
    } catch {
      return null;
    }
  }

  /**
   * Pobierz synonimy (nazwy handlowe, potoczne) - z tłumaczeniem PL→EN
   */
  async getSynonyms(name: string): Promise<string[]> {
    // 🔤 AUTOMATYCZNE TŁUMACZENIE!
    const englishName = translateToEnglish(name);
    
    try {
      const response = await fetch(
        `${this.baseUrl}/compound/name/${encodeURIComponent(englishName)}/synonyms/JSON`
      );

      if (!response.ok) return [];
      const data = await response.json();
      return data.InformationList?.Information?.[0]?.Synonym?.slice(0, 20) || [];
    } catch {
      return [];
    }
  }

  /**
   * Pobierz obraz struktury 2D (PNG) - z tłumaczeniem PL→EN
   */
  getStructureImageUrl(name: string, size: number = 300): string {
    const englishName = translateToEnglish(name);
    return `${this.baseUrl}/compound/name/${encodeURIComponent(englishName)}/PNG?image_size=${size}x${size}`;
  }

  /**
   * Pobierz obraz struktury po CID
   */
  getStructureImageByCID(cid: number, size: number = 300): string {
    return `${this.baseUrl}/compound/cid/${cid}/PNG?image_size=${size}x${size}`;
  }

  /**
   * Pobierz plik SDF (3D struktura) - z tłumaczeniem PL→EN
   */
  async get3DStructure(name: string): Promise<string | null> {
    const englishName = translateToEnglish(name);
    try {
      const response = await fetch(
        `${this.baseUrl}/compound/name/${encodeURIComponent(englishName)}/SDF?record_type=3d`
      );
      if (!response.ok) return null;
      return await response.text();
    } catch {
      return null;
    }
  }

  /**
   * Wyszukaj podobne związki (Tanimoto similarity)
   */
  async findSimilar(smiles: string, threshold: number = 90): Promise<number[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/compound/similarity/smiles/${encodeURIComponent(smiles)}/JSON?Threshold=${threshold}&MaxRecords=10`
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.IdentifierList?.CID || [];
    } catch {
      return [];
    }
  }

  /**
   * Wyszukaj związki po formule
   */
  async searchByFormula(formula: string): Promise<number[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/compound/fastformula/${encodeURIComponent(formula)}/cids/JSON`
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.IdentifierList?.CID?.slice(0, 20) || [];
    } catch {
      return [];
    }
  }

  /**
   * Pobierz szczegóły związku po CID
   */
  async getCompoundByCID(cid: number): Promise<PubChemCompound | null> {
    try {
      const properties = 'MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES,XLogP,TPSA,HBondDonorCount,HBondAcceptorCount';
      const response = await fetch(
        `${this.baseUrl}/compound/cid/${cid}/property/${properties}/JSON`
      );
      if (!response.ok) return null;
      const data = await response.json();
      return data.PropertyTable?.Properties?.[0] || null;
    } catch {
      return null;
    }
  }

  /**
   * Formatuj dane do wyświetlenia
   */
  formatCompoundInfo(compound: PubChemCompound): string {
    return `📊 **Dane z PubChem** (CID: ${compound.CID})
━━━━━━━━━━━━━━━━━━━━━━━━━━━
**Wzór:** ${compound.MolecularFormula}
**Masa molowa:** ${compound.MolecularWeight?.toFixed(2)} g/mol
**Nazwa IUPAC:** ${compound.IUPACName || 'N/A'}
**SMILES:** \`${compound.CanonicalSMILES}\`
**LogP:** ${compound.XLogP ?? 'N/A'}
**TPSA:** ${compound.TPSA ?? 'N/A'} Å²
**Donory H:** ${compound.HBondDonorCount ?? 'N/A'}
**Akceptory H:** ${compound.HBondAcceptorCount ?? 'N/A'}
**Wiązania rotacyjne:** ${compound.RotatableBondCount ?? 'N/A'}`;
  }
}

// Singleton instance
export const pubchemService = new PubChemService();
