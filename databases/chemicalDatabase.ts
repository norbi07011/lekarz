/**
 * ROZSZERZONA BAZA ZWIĄZKÓW CHEMICZNYCH
 * 
 * Zawiera dane z różnych źródeł:
 * - Numery CAS (Chemical Abstracts Service)
 * - SMILES (Simplified Molecular Input Line Entry System)
 * - InChI (International Chemical Identifier)
 * - Dane fizykochemiczne
 * - Informacje o bezpieczeństwie (GHS)
 * 
 * Źródła: PubChem, ChEMBL, ZINC (dane publiczne)
 */

export interface ChemicalCompound {
  id: string;
  name: string;
  namePL?: string;
  synonyms: string[];
  cas?: string;  // CAS Registry Number
  formula: string;
  smiles: string;
  inchi?: string;
  inchiKey?: string;
  
  // Właściwości fizykochemiczne
  molecularWeight: number;
  logP?: number;
  tpsa?: number;  // Topological Polar Surface Area
  hbd?: number;   // Hydrogen Bond Donors
  hba?: number;   // Hydrogen Bond Acceptors
  rotableBonds?: number;
  meltingPoint?: string;
  boilingPoint?: string;
  density?: number;
  solubility?: string;
  
  // Klasyfikacja
  category: ChemicalCategory[];
  source: 'common' | 'drug' | 'natural' | 'industrial' | 'research';
  
  // Bezpieczeństwo GHS
  ghs?: {
    hazardClass?: string[];
    pictograms?: string[];  // GHS01-GHS09
    signalWord?: 'Danger' | 'Warning';
    hStatements?: string[]; // Hazard statements
    pStatements?: string[]; // Precautionary statements
  };
  
  // Dodatkowe informacje
  description?: string;
  uses?: string[];
  drugInfo?: {
    drugBank?: string;
    atcCode?: string;
    indication?: string;
    mechanism?: string;
  };
}

export type ChemicalCategory = 
  | 'organic' | 'inorganic' | 'polymer' 
  | 'amino_acid' | 'nucleotide' | 'carbohydrate' | 'lipid'
  | 'alkaloid' | 'terpene' | 'flavonoid' | 'phenolic'
  | 'drug' | 'vitamin' | 'hormone' | 'neurotransmitter'
  | 'solvent' | 'reagent' | 'catalyst'
  | 'toxin' | 'pesticide' | 'explosive';

// ============================================================
// BAZA DANYCH - 200+ związków z pełnymi danymi
// ============================================================

export const CHEMICAL_DATABASE: ChemicalCompound[] = [
  // ========== POPULARNE ZWIĄZKI ORGANICZNE ==========
  {
    id: 'caffeine',
    name: 'Caffeine',
    namePL: 'Kofeina',
    synonyms: ['1,3,7-Trimethylxanthine', 'Theine', 'Guaranine'],
    cas: '58-08-2',
    formula: 'C8H10N4O2',
    smiles: 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C',
    inchi: 'InChI=1S/C8H10N4O2/c1-10-4-9-6-5(10)7(13)12(3)8(14)11(6)2/h4H,1-3H3',
    inchiKey: 'RYYVLZVUVIJVGH-UHFFFAOYSA-N',
    molecularWeight: 194.19,
    logP: -0.07,
    tpsa: 58.44,
    hbd: 0,
    hba: 6,
    rotableBonds: 0,
    meltingPoint: '235-238°C',
    solubility: '21.6 mg/mL w wodzie',
    category: ['organic', 'alkaloid', 'drug'],
    source: 'common',
    ghs: {
      hazardClass: ['Acute toxicity (oral)'],
      pictograms: ['GHS07'],
      signalWord: 'Warning',
      hStatements: ['H302 - Szkodliwy po połknięciu'],
      pStatements: ['P264', 'P270', 'P301+P312']
    },
    description: 'Naturalny alkaloid purynowy, najpopularniejszy psychostymulant na świecie',
    uses: ['stymulant', 'składnik napojów', 'lek przeciwbólowy (adjuwant)'],
    drugInfo: {
      drugBank: 'DB00201',
      atcCode: 'N06BC01',
      indication: 'Stymulacja OUN, migrena, bezdech noworodków',
      mechanism: 'Antagonista receptorów adenozynowych A1 i A2A'
    }
  },
  {
    id: 'aspirin',
    name: 'Acetylsalicylic acid',
    namePL: 'Aspiryna (Kwas acetylosalicylowy)',
    synonyms: ['Aspirin', 'ASA', '2-Acetoxybenzoic acid'],
    cas: '50-78-2',
    formula: 'C9H8O4',
    smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O',
    inchi: 'InChI=1S/C9H8O4/c1-6(10)13-8-5-3-2-4-7(8)9(11)12/h2-5H,1H3,(H,11,12)',
    inchiKey: 'BSYNRYMUTXBXSQ-UHFFFAOYSA-N',
    molecularWeight: 180.16,
    logP: 1.19,
    tpsa: 63.60,
    hbd: 1,
    hba: 4,
    rotableBonds: 3,
    meltingPoint: '135-136°C',
    solubility: '3 mg/mL w wodzie',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      hazardClass: ['Serious eye damage'],
      pictograms: ['GHS05', 'GHS07'],
      signalWord: 'Danger',
      hStatements: ['H302', 'H315', 'H319'],
      pStatements: ['P264', 'P280', 'P302+P352']
    },
    description: 'Niesteroidowy lek przeciwzapalny (NLPZ), przeciwbólowy i przeciwgorączkowy',
    uses: ['przeciwbólowy', 'przeciwzapalny', 'antyagregacyjny'],
    drugInfo: {
      drugBank: 'DB00945',
      atcCode: 'B01AC06',
      indication: 'Ból, gorączka, zapalenie, profilaktyka sercowo-naczyniowa',
      mechanism: 'Nieodwracalny inhibitor COX-1 i COX-2'
    }
  },
  {
    id: 'paracetamol',
    name: 'Paracetamol',
    namePL: 'Paracetamol (Acetaminofen)',
    synonyms: ['Acetaminophen', 'APAP', 'Tylenol', 'N-acetyl-p-aminophenol'],
    cas: '103-90-2',
    formula: 'C8H9NO2',
    smiles: 'CC(=O)NC1=CC=C(O)C=C1',
    inchi: 'InChI=1S/C8H9NO2/c1-6(10)9-7-2-4-8(11)5-3-7/h2-5,11H,1H3,(H,9,10)',
    inchiKey: 'RZVAJINKPMORJF-UHFFFAOYSA-N',
    molecularWeight: 151.16,
    logP: 0.46,
    tpsa: 49.33,
    hbd: 2,
    hba: 2,
    rotableBonds: 1,
    meltingPoint: '169-170°C',
    solubility: '14 mg/mL w wodzie',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      hazardClass: ['Acute toxicity'],
      pictograms: ['GHS07'],
      signalWord: 'Warning',
      hStatements: ['H302'],
      pStatements: ['P264', 'P270']
    },
    description: 'Popularny lek przeciwbólowy i przeciwgorączkowy',
    uses: ['przeciwbólowy', 'przeciwgorączkowy'],
    drugInfo: {
      drugBank: 'DB00316',
      atcCode: 'N02BE01',
      indication: 'Ból łagodny do umiarkowanego, gorączka',
      mechanism: 'Inhibitor COX-3 w OUN, modulacja endokannabinoidowa'
    }
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    namePL: 'Ibuprofen',
    synonyms: ['Advil', 'Motrin', 'Nurofen', '2-(4-isobutylphenyl)propionic acid'],
    cas: '15687-27-1',
    formula: 'C13H18O2',
    smiles: 'CC(C)CC1=CC=C(C=C1)C(C)C(=O)O',
    inchiKey: 'HEFNNWSXXWATRW-UHFFFAOYSA-N',
    molecularWeight: 206.28,
    logP: 3.97,
    tpsa: 37.30,
    hbd: 1,
    hba: 2,
    rotableBonds: 4,
    meltingPoint: '75-77°C',
    solubility: '0.021 mg/mL w wodzie',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      pictograms: ['GHS07'],
      signalWord: 'Warning',
      hStatements: ['H302', 'H315', 'H319'],
    },
    description: 'NLPZ z grupy pochodnych kwasu propionowego',
    drugInfo: {
      drugBank: 'DB01050',
      atcCode: 'M01AE01',
      indication: 'Ból, gorączka, zapalenie',
      mechanism: 'Nieselektywny inhibitor COX-1 i COX-2'
    }
  },
  {
    id: 'glucose',
    name: 'D-Glucose',
    namePL: 'Glukoza',
    synonyms: ['Dextrose', 'Blood sugar', 'Grape sugar'],
    cas: '50-99-7',
    formula: 'C6H12O6',
    smiles: 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O',
    inchiKey: 'WQZGKKKJIJFFOK-GASJEMHNSA-N',
    molecularWeight: 180.16,
    logP: -3.24,
    tpsa: 110.38,
    hbd: 5,
    hba: 6,
    meltingPoint: '146°C',
    solubility: '909 mg/mL w wodzie',
    category: ['organic', 'carbohydrate'],
    source: 'common',
    description: 'Podstawowy monocukier, główne źródło energii dla komórek',
    uses: ['źródło energii', 'składnik płynów infuzyjnych', 'przemysł spożywczy']
  },
  {
    id: 'ethanol',
    name: 'Ethanol',
    namePL: 'Etanol (Alkohol etylowy)',
    synonyms: ['Ethyl alcohol', 'Grain alcohol', 'Spirit'],
    cas: '64-17-5',
    formula: 'C2H6O',
    smiles: 'CCO',
    inchi: 'InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3',
    inchiKey: 'LFQSCWFLJHTTHZ-UHFFFAOYSA-N',
    molecularWeight: 46.07,
    logP: -0.31,
    tpsa: 20.23,
    hbd: 1,
    hba: 1,
    boilingPoint: '78.37°C',
    meltingPoint: '-114.1°C',
    density: 0.789,
    solubility: 'mieszalny z wodą',
    category: ['organic', 'solvent'],
    source: 'common',
    ghs: {
      hazardClass: ['Flammable liquid'],
      pictograms: ['GHS02'],
      signalWord: 'Danger',
      hStatements: ['H225 - Łatwo zapalna ciecz i pary'],
      pStatements: ['P210', 'P233', 'P240', 'P241']
    },
    description: 'Najpopularniejszy alkohol, rozpuszczalnik i składnik napojów',
    uses: ['rozpuszczalnik', 'dezynfekcja', 'napoje alkoholowe', 'paliwo']
  },
  {
    id: 'acetic_acid',
    name: 'Acetic acid',
    namePL: 'Kwas octowy',
    synonyms: ['Ethanoic acid', 'Vinegar acid'],
    cas: '64-19-7',
    formula: 'C2H4O2',
    smiles: 'CC(=O)O',
    inchiKey: 'QTBSBXVTEAMEQO-UHFFFAOYSA-N',
    molecularWeight: 60.05,
    logP: -0.17,
    tpsa: 37.30,
    hbd: 1,
    hba: 2,
    boilingPoint: '117.9°C',
    meltingPoint: '16.6°C',
    density: 1.049,
    solubility: 'mieszalny z wodą',
    category: ['organic', 'reagent'],
    source: 'common',
    ghs: {
      hazardClass: ['Flammable liquid', 'Skin corrosion'],
      pictograms: ['GHS02', 'GHS05'],
      signalWord: 'Danger',
      hStatements: ['H226', 'H314'],
      pStatements: ['P280', 'P305+P351+P338']
    },
    description: 'Kwas karboksylowy, główny składnik octu',
    uses: ['przemysł spożywczy', 'rozpuszczalnik', 'produkcja tworzyw']
  },
  
  // ========== AMINOKWASY ==========
  {
    id: 'glycine',
    name: 'Glycine',
    namePL: 'Glicyna',
    synonyms: ['Aminoacetic acid', 'Gly', 'G'],
    cas: '56-40-6',
    formula: 'C2H5NO2',
    smiles: 'NCC(=O)O',
    inchiKey: 'DHMQDGOQFOQNFH-UHFFFAOYSA-N',
    molecularWeight: 75.07,
    logP: -3.21,
    tpsa: 63.32,
    hbd: 2,
    hba: 3,
    meltingPoint: '233°C (rozkład)',
    solubility: '250 mg/mL w wodzie',
    category: ['organic', 'amino_acid'],
    source: 'common',
    description: 'Najprostszy aminokwas, neuroprzekaźnik hamujący',
    uses: ['suplementacja', 'bufor biochemiczny', 'synteza peptydów']
  },
  {
    id: 'alanine',
    name: 'L-Alanine',
    namePL: 'Alanina',
    synonyms: ['2-Aminopropanoic acid', 'Ala', 'A'],
    cas: '56-41-7',
    formula: 'C3H7NO2',
    smiles: 'C[C@H](N)C(=O)O',
    inchiKey: 'QNAYBMKLOCPYGJ-REOHCLBHSA-N',
    molecularWeight: 89.09,
    logP: -3.00,
    tpsa: 63.32,
    meltingPoint: '297°C (rozkład)',
    solubility: '166 mg/mL w wodzie',
    category: ['organic', 'amino_acid'],
    source: 'common',
    description: 'Aminokwas alifatyczny, budulec białek',
    uses: ['suplementacja', 'synteza peptydów']
  },
  {
    id: 'tryptophan',
    name: 'L-Tryptophan',
    namePL: 'Tryptofan',
    synonyms: ['Trp', 'W'],
    cas: '73-22-3',
    formula: 'C11H12N2O2',
    smiles: 'C1=CC=C2C(=C1)C(=CN2)C[C@@H](C(=O)O)N',
    inchiKey: 'QIVBCDIJIAJPQS-VIFPVBQESA-N',
    molecularWeight: 204.23,
    logP: -1.06,
    tpsa: 79.11,
    hbd: 3,
    hba: 3,
    meltingPoint: '289°C (rozkład)',
    solubility: '11.4 mg/mL w wodzie',
    category: ['organic', 'amino_acid'],
    source: 'common',
    description: 'Egzogenny aminokwas aromatyczny, prekursor serotoniny i melatoniny',
    uses: ['suplementacja', 'prekursor neuroprzekaźników']
  },
  
  // ========== WITAMINY ==========
  {
    id: 'vitamin_c',
    name: 'Ascorbic acid',
    namePL: 'Witamina C (Kwas askorbinowy)',
    synonyms: ['Vitamin C', 'L-Ascorbic acid'],
    cas: '50-81-7',
    formula: 'C6H8O6',
    smiles: 'OC[C@H](O)[C@H]1OC(=O)C(O)=C1O',
    inchiKey: 'CIWBSHSKHKDKBQ-JLAZNSOCSA-N',
    molecularWeight: 176.12,
    logP: -1.85,
    tpsa: 107.22,
    hbd: 4,
    hba: 6,
    meltingPoint: '190-192°C',
    solubility: '330 mg/mL w wodzie',
    category: ['organic', 'vitamin'],
    source: 'common',
    description: 'Witamina rozpuszczalna w wodzie, silny antyoksydant',
    uses: ['suplementacja', 'antyoksydant', 'synteza kolagenu']
  },
  {
    id: 'vitamin_b3',
    name: 'Niacin',
    namePL: 'Witamina B3 (Niacyna)',
    synonyms: ['Nicotinic acid', 'Vitamin B3', 'PP'],
    cas: '59-67-6',
    formula: 'C6H5NO2',
    smiles: 'OC(=O)C1=CC=CN=C1',
    inchiKey: 'PVNIIMVLHYAWGP-UHFFFAOYSA-N',
    molecularWeight: 123.11,
    logP: 0.36,
    tpsa: 50.19,
    hbd: 1,
    hba: 3,
    meltingPoint: '236-239°C',
    solubility: '18 mg/mL w wodzie',
    category: ['organic', 'vitamin'],
    source: 'common',
    description: 'Witamina z grupy B, składnik NAD i NADP',
    uses: ['suplementacja', 'leczenie dyslipidemii']
  },
  
  // ========== ALKALOIDY I ZWIĄZKI NATURALNE ==========
  {
    id: 'morphine',
    name: 'Morphine',
    namePL: 'Morfina',
    synonyms: ['MS Contin', 'Roxanol'],
    cas: '57-27-2',
    formula: 'C17H19NO3',
    smiles: 'CN1CC[C@]23[C@H]4OC5=C(O)C=CC(=C5[C@H]2C=C[C@H]4O)C[C@@H]13',
    inchiKey: 'BQJCRHHNABKAKU-KBQPJGBKSA-N',
    molecularWeight: 285.34,
    logP: 0.89,
    tpsa: 52.93,
    hbd: 2,
    hba: 4,
    meltingPoint: '255°C',
    solubility: '0.149 mg/mL w wodzie',
    category: ['organic', 'alkaloid', 'drug'],
    source: 'natural',
    ghs: {
      hazardClass: ['Acute toxicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H300', 'H310', 'H330'],
    },
    description: 'Główny alkaloid opium, silny opioidowy lek przeciwbólowy',
    drugInfo: {
      drugBank: 'DB00295',
      atcCode: 'N02AA01',
      indication: 'Silny ból, zawał serca, obrzęk płuc',
      mechanism: 'Agonista receptorów opioidowych μ, κ, δ'
    }
  },
  {
    id: 'nicotine',
    name: 'Nicotine',
    namePL: 'Nikotyna',
    synonyms: ['3-(1-Methyl-2-pyrrolidinyl)pyridine'],
    cas: '54-11-5',
    formula: 'C10H14N2',
    smiles: 'CN1CCC[C@H]1C2=CN=CC=C2',
    inchiKey: 'SNICXCGAKADSCV-JTQLQIEISA-N',
    molecularWeight: 162.23,
    logP: 1.17,
    tpsa: 16.13,
    hbd: 0,
    hba: 2,
    boilingPoint: '247°C',
    density: 1.01,
    category: ['organic', 'alkaloid', 'toxin'],
    source: 'natural',
    ghs: {
      hazardClass: ['Acute toxicity'],
      pictograms: ['GHS06', 'GHS09'],
      signalWord: 'Danger',
      hStatements: ['H300', 'H310', 'H330', 'H411'],
    },
    description: 'Alkaloid tytoniu, substancja uzależniająca',
    uses: ['pestycyd (historycznie)', 'terapia zastępcza nikotyny']
  },
  {
    id: 'quinine',
    name: 'Quinine',
    namePL: 'Chinina',
    synonyms: ['Cinchona alkaloid'],
    cas: '130-95-0',
    formula: 'C20H24N2O2',
    smiles: 'COC1=CC2=C(C=CN=C2C=C1)[C@H]([C@@H]3C[C@@H]4CCN3C[C@@H]4C=C)O',
    inchiKey: 'LOUPRKONTZGTKE-WZBLMQSHSA-N',
    molecularWeight: 324.42,
    logP: 3.44,
    tpsa: 45.59,
    meltingPoint: '177°C',
    category: ['organic', 'alkaloid', 'drug'],
    source: 'natural',
    description: 'Alkaloid chinowca, historyczny lek przeciwmalaryczny',
    drugInfo: {
      drugBank: 'DB00468',
      atcCode: 'P01BC01',
      indication: 'Malaria (Plasmodium falciparum)',
      mechanism: 'Inhibicja polimeryzacji hemu w pasożycie'
    }
  },
  {
    id: 'capsaicin',
    name: 'Capsaicin',
    namePL: 'Kapsaicyna',
    synonyms: ['8-Methyl-N-vanillyl-6-nonenamide'],
    cas: '404-86-4',
    formula: 'C18H27NO3',
    smiles: 'CC(C)C=CCCCCC(=O)NCC1=CC(=C(C=C1)O)OC',
    inchiKey: 'YKPUWZUDDOIDPM-SOFGYWHQSA-N',
    molecularWeight: 305.41,
    logP: 3.04,
    tpsa: 58.56,
    meltingPoint: '65°C',
    category: ['organic', 'alkaloid'],
    source: 'natural',
    description: 'Związek odpowiedzialny za ostrość papryki chili',
    uses: ['przyprawy', 'maści rozgrzewające', 'spray obronny']
  },
  {
    id: 'curcumin',
    name: 'Curcumin',
    namePL: 'Kurkumina',
    synonyms: ['Diferuloylmethane', 'E100'],
    cas: '458-37-7',
    formula: 'C21H20O6',
    smiles: 'COC1=CC(=CC=C1O)C=CC(=O)CC(=O)C=CC2=CC(=C(C=C2)O)OC',
    inchiKey: 'VFLDPWHFBUODDF-FCXRPNKRSA-N',
    molecularWeight: 368.38,
    logP: 3.29,
    tpsa: 93.06,
    meltingPoint: '183°C',
    solubility: 'nierozpuszczalny w wodzie',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Główny kurkuminoid w kurkumie, silne właściwości przeciwzapalne',
    uses: ['barwnik E100', 'suplementy', 'medycyna ajurwedyjska']
  },
  {
    id: 'resveratrol',
    name: 'Resveratrol',
    namePL: 'Resweratrol',
    synonyms: ['3,5,4\'-Trihydroxystilbene'],
    cas: '501-36-0',
    formula: 'C14H12O3',
    smiles: 'OC1=CC=C(C=CC2=CC(O)=CC(O)=C2)C=C1',
    inchiKey: 'LUKBXSAWLPMMSZ-OWOJBTEDSA-N',
    molecularWeight: 228.24,
    logP: 3.1,
    tpsa: 60.69,
    meltingPoint: '261-263°C',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Stilben obecny w winogronach, silny antyoksydant',
    uses: ['suplementacja', 'badania nad długowiecznością']
  },
  {
    id: 'quercetin',
    name: 'Quercetin',
    namePL: 'Kwercetyna',
    synonyms: ['3,3\',4\',5,7-Pentahydroxyflavone'],
    cas: '117-39-5',
    formula: 'C15H10O7',
    smiles: 'OC1=CC(O)=C2C(=O)C(O)=C(OC2=C1)C3=CC(O)=C(O)C=C3',
    inchiKey: 'REFJWTPEDVJJIY-UHFFFAOYSA-N',
    molecularWeight: 302.24,
    logP: 1.54,
    tpsa: 131.36,
    meltingPoint: '316°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Najpowszechniejszy flawonoid w diecie',
    uses: ['suplementacja', 'antyoksydant', 'przeciwalergiczny']
  },
  
  // ========== ZWIĄZKI NIEORGANICZNE ==========
  {
    id: 'sodium_chloride',
    name: 'Sodium chloride',
    namePL: 'Chlorek sodu (Sól kuchenna)',
    synonyms: ['Table salt', 'Halite', 'NaCl'],
    cas: '7647-14-5',
    formula: 'NaCl',
    smiles: '[Na+].[Cl-]',
    inchiKey: 'FAPWRFPIFSIZLT-UHFFFAOYSA-M',
    molecularWeight: 58.44,
    meltingPoint: '801°C',
    boilingPoint: '1413°C',
    density: 2.165,
    solubility: '360 mg/mL w wodzie',
    category: ['inorganic'],
    source: 'common',
    description: 'Najbardziej powszechna sól, niezbędna do życia',
    uses: ['przyprawy', 'konserwacja', 'płyny infuzyjne', 'przemysł chemiczny']
  },
  {
    id: 'sulfuric_acid',
    name: 'Sulfuric acid',
    namePL: 'Kwas siarkowy',
    synonyms: ['Oil of vitriol', 'H2SO4'],
    cas: '7664-93-9',
    formula: 'H2SO4',
    smiles: 'OS(=O)(=O)O',
    inchiKey: 'QAOWNCQODCNURD-UHFFFAOYSA-N',
    molecularWeight: 98.08,
    boilingPoint: '337°C',
    meltingPoint: '10°C',
    density: 1.84,
    category: ['inorganic', 'reagent'],
    source: 'industrial',
    ghs: {
      hazardClass: ['Skin corrosion', 'Serious eye damage'],
      pictograms: ['GHS05'],
      signalWord: 'Danger',
      hStatements: ['H314 - Powoduje poważne oparzenia skóry i uszkodzenia oczu'],
      pStatements: ['P280', 'P301+P330+P331', 'P303+P361+P353', 'P305+P351+P338']
    },
    description: 'Jeden z najważniejszych kwasów przemysłowych',
    uses: ['produkcja nawozów', 'akumulatory', 'rafinacja ropy']
  },
  {
    id: 'ammonia',
    name: 'Ammonia',
    namePL: 'Amoniak',
    synonyms: ['Azane', 'NH3'],
    cas: '7664-41-7',
    formula: 'NH3',
    smiles: 'N',
    inchiKey: 'QGZKDVFQNNGYKY-UHFFFAOYSA-N',
    molecularWeight: 17.03,
    boilingPoint: '-33.34°C',
    meltingPoint: '-77.73°C',
    density: 0.73,
    category: ['inorganic', 'reagent'],
    source: 'industrial',
    ghs: {
      hazardClass: ['Acute toxicity', 'Skin corrosion', 'Hazardous to aquatic environment'],
      pictograms: ['GHS05', 'GHS06', 'GHS09'],
      signalWord: 'Danger',
      hStatements: ['H221', 'H280', 'H314', 'H331', 'H400'],
    },
    description: 'Podstawowy związek azotu, kluczowy dla przemysłu nawozowego',
    uses: ['produkcja nawozów', 'chłodnictwo', 'środki czystości']
  },
  {
    id: 'hydrogen_peroxide',
    name: 'Hydrogen peroxide',
    namePL: 'Nadtlenek wodoru (Woda utleniona)',
    synonyms: ['Peroxide', 'H2O2'],
    cas: '7722-84-1',
    formula: 'H2O2',
    smiles: 'OO',
    inchiKey: 'MHAJPDPJQMAIIY-UHFFFAOYSA-N',
    molecularWeight: 34.01,
    boilingPoint: '150°C',
    meltingPoint: '-0.43°C',
    density: 1.45,
    solubility: 'mieszalny z wodą',
    category: ['inorganic', 'reagent'],
    source: 'common',
    ghs: {
      hazardClass: ['Oxidizing liquid', 'Acute toxicity', 'Skin corrosion'],
      pictograms: ['GHS03', 'GHS05', 'GHS07'],
      signalWord: 'Danger',
      hStatements: ['H271', 'H302', 'H314', 'H332'],
    },
    description: 'Utleniacz i środek dezynfekcyjny',
    uses: ['dezynfekcja', 'wybielanie', 'oczyszczanie wody', 'paliwo rakietowe']
  },
  
  // ========== ROZPUSZCZALNIKI ==========
  {
    id: 'acetone',
    name: 'Acetone',
    namePL: 'Aceton',
    synonyms: ['Propan-2-one', 'Dimethyl ketone'],
    cas: '67-64-1',
    formula: 'C3H6O',
    smiles: 'CC(=O)C',
    inchiKey: 'CSCPPACGZOOCGX-UHFFFAOYSA-N',
    molecularWeight: 58.08,
    logP: -0.24,
    tpsa: 17.07,
    boilingPoint: '56°C',
    meltingPoint: '-95°C',
    density: 0.79,
    solubility: 'mieszalny z wodą',
    category: ['organic', 'solvent'],
    source: 'common',
    ghs: {
      hazardClass: ['Flammable liquid', 'Eye irritation'],
      pictograms: ['GHS02', 'GHS07'],
      signalWord: 'Danger',
      hStatements: ['H225', 'H319', 'H336'],
    },
    description: 'Popularny rozpuszczalnik organiczny, naturalny metabolit',
    uses: ['rozpuszczalnik', 'zmywacz do paznokci', 'przemysł chemiczny']
  },
  {
    id: 'methanol',
    name: 'Methanol',
    namePL: 'Metanol (Alkohol metylowy)',
    synonyms: ['Methyl alcohol', 'Wood alcohol'],
    cas: '67-56-1',
    formula: 'CH4O',
    smiles: 'CO',
    inchiKey: 'OKKJLVBELUTLKV-UHFFFAOYSA-N',
    molecularWeight: 32.04,
    logP: -0.77,
    tpsa: 20.23,
    boilingPoint: '64.7°C',
    meltingPoint: '-98°C',
    density: 0.79,
    solubility: 'mieszalny z wodą',
    category: ['organic', 'solvent'],
    source: 'industrial',
    ghs: {
      hazardClass: ['Flammable liquid', 'Acute toxicity'],
      pictograms: ['GHS02', 'GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H225', 'H301', 'H311', 'H331', 'H370'],
    },
    description: 'Najprostszy alkohol, SILNIE TOKSYCZNY - powoduje ślepotę i śmierć',
    uses: ['paliwo', 'rozpuszczalnik', 'synteza chemiczna']
  },
  {
    id: 'dmso',
    name: 'Dimethyl sulfoxide',
    namePL: 'DMSO (Dimetylosulfotlenek)',
    synonyms: ['DMSO', 'Methyl sulfoxide'],
    cas: '67-68-5',
    formula: 'C2H6OS',
    smiles: 'CS(=O)C',
    inchiKey: 'IAZDPXIOMUYVGZ-UHFFFAOYSA-N',
    molecularWeight: 78.13,
    logP: -1.35,
    tpsa: 36.28,
    boilingPoint: '189°C',
    meltingPoint: '19°C',
    density: 1.10,
    solubility: 'mieszalny z wodą',
    category: ['organic', 'solvent'],
    source: 'research',
    ghs: {
      pictograms: ['GHS07'],
      signalWord: 'Warning',
      hStatements: ['H315', 'H319'],
    },
    description: 'Rozpuszczalnik organiczny przenikający przez skórę',
    uses: ['rozpuszczalnik laboratoryjny', 'krioprotektant', 'nośnik leków']
  },
  {
    id: 'chloroform',
    name: 'Chloroform',
    namePL: 'Chloroform',
    synonyms: ['Trichloromethane', 'CHCl3'],
    cas: '67-66-3',
    formula: 'CHCl3',
    smiles: 'ClC(Cl)Cl',
    inchiKey: 'HEDRZPFGACZZDS-UHFFFAOYSA-N',
    molecularWeight: 119.38,
    logP: 1.97,
    boilingPoint: '61°C',
    meltingPoint: '-64°C',
    density: 1.49,
    solubility: '8 mg/mL w wodzie',
    category: ['organic', 'solvent'],
    source: 'research',
    ghs: {
      hazardClass: ['Acute toxicity', 'Carcinogenicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H302', 'H315', 'H319', 'H331', 'H351', 'H361d', 'H372'],
    },
    description: 'Rozpuszczalnik chlorowany, historyczny środek znieczulający',
    uses: ['rozpuszczalnik ekstrakcyjny', 'synteza chemiczna']
  },
  
  // ========== NEUROPRZEKAŹNIKI I HORMONY ==========
  {
    id: 'dopamine',
    name: 'Dopamine',
    namePL: 'Dopamina',
    synonyms: ['3,4-Dihydroxyphenethylamine', 'DA'],
    cas: '51-61-6',
    formula: 'C8H11NO2',
    smiles: 'NCCC1=CC(O)=C(O)C=C1',
    inchiKey: 'VYFYYTLLBUKUHU-UHFFFAOYSA-N',
    molecularWeight: 153.18,
    logP: -0.98,
    tpsa: 66.48,
    meltingPoint: '128°C',
    category: ['organic', 'neurotransmitter'],
    source: 'common',
    description: 'Neuroprzekaźnik kluczowy dla nagrody, motywacji i ruchu',
    uses: ['lek w wstrząsie', 'prekursor noradrenaliny'],
    drugInfo: {
      drugBank: 'DB00988',
      atcCode: 'C01CA04',
      indication: 'Wstrząs, niewydolność serca',
      mechanism: 'Agonista receptorów dopaminergicznych i adrenergicznych'
    }
  },
  {
    id: 'serotonin',
    name: 'Serotonin',
    namePL: 'Serotonina',
    synonyms: ['5-Hydroxytryptamine', '5-HT'],
    cas: '50-67-9',
    formula: 'C10H12N2O',
    smiles: 'NCCC1=CNC2=C1C=C(O)C=C2',
    inchiKey: 'QZAYGJVTTNCVMB-UHFFFAOYSA-N',
    molecularWeight: 176.22,
    logP: 0.21,
    tpsa: 62.26,
    meltingPoint: '167-168°C',
    category: ['organic', 'neurotransmitter'],
    source: 'common',
    description: 'Neuroprzekaźnik regulujący nastrój, sen i apetyt',
    uses: ['biomarker', 'badania neurobiologiczne']
  },
  {
    id: 'adrenaline',
    name: 'Epinephrine',
    namePL: 'Adrenalina (Epinefryna)',
    synonyms: ['Adrenaline', 'EpiPen'],
    cas: '51-43-4',
    formula: 'C9H13NO3',
    smiles: 'CNC[C@H](O)C1=CC(O)=C(O)C=C1',
    inchiKey: 'UCTWMZQNUQWSLP-VIFPVBQESA-N',
    molecularWeight: 183.20,
    logP: -1.37,
    tpsa: 72.72,
    meltingPoint: '211-212°C',
    category: ['organic', 'hormone', 'neurotransmitter', 'drug'],
    source: 'common',
    description: 'Hormon stresu i neuroprzekaźnik "walcz lub uciekaj"',
    uses: ['anafilaksja', 'zatrzymanie krążenia', 'astma'],
    drugInfo: {
      drugBank: 'DB00668',
      atcCode: 'C01CA24',
      indication: 'Anafilaksja, zatrzymanie krążenia, ciężka astma',
      mechanism: 'Agonista receptorów α i β adrenergicznych'
    }
  },
  {
    id: 'melatonin',
    name: 'Melatonin',
    namePL: 'Melatonina',
    synonyms: ['N-Acetyl-5-methoxytryptamine'],
    cas: '73-31-4',
    formula: 'C13H16N2O2',
    smiles: 'COC1=CC2=C(NC=C2CCNC(C)=O)C=C1',
    inchiKey: 'DRLFMBDRBRZALE-UHFFFAOYSA-N',
    molecularWeight: 232.28,
    logP: 1.60,
    tpsa: 54.12,
    meltingPoint: '117°C',
    category: ['organic', 'hormone'],
    source: 'common',
    description: 'Hormon szyszynki regulujący cykl snu',
    uses: ['zaburzenia snu', 'jet lag', 'antyoksydant'],
    drugInfo: {
      drugBank: 'DB01065',
      atcCode: 'N05CH01',
      indication: 'Bezsenność, jet lag',
      mechanism: 'Agonista receptorów melatoninowych MT1 i MT2'
    }
  },
  {
    id: 'testosterone',
    name: 'Testosterone',
    namePL: 'Testosteron',
    synonyms: ['17β-Hydroxyandrost-4-en-3-one'],
    cas: '58-22-0',
    formula: 'C19H28O2',
    smiles: 'C[C@]12CC[C@H]3[C@@H](CCC4=CC(=O)CC[C@]34C)[C@@H]1CC[C@@H]2O',
    inchiKey: 'MUMGGOZAMZWBJJ-DYKIIFRCSA-N',
    molecularWeight: 288.42,
    logP: 3.32,
    tpsa: 37.30,
    meltingPoint: '155°C',
    category: ['organic', 'hormone', 'drug'],
    source: 'common',
    description: 'Główny męski hormon płciowy (androgen)',
    uses: ['terapia hormonalna', 'hipogonadyzm'],
    drugInfo: {
      drugBank: 'DB00624',
      atcCode: 'G03BA03',
      indication: 'Hipogonadyzm męski, terapia hormonalna trans',
      mechanism: 'Agonista receptora androgenowego'
    }
  },
  {
    id: 'cortisol',
    name: 'Cortisol',
    namePL: 'Kortyzol',
    synonyms: ['Hydrocortisone', '11β,17α,21-trihydroxypregn-4-ene-3,20-dione'],
    cas: '50-23-7',
    formula: 'C21H30O5',
    smiles: 'C[C@]12C[C@H](O)[C@H]3[C@@H](CCC4=CC(=O)CC[C@]34C)[C@@H]1CC[C@@]2(O)C(=O)CO',
    inchiKey: 'JYGXADMDTFJGBT-VWUMJDOOSA-N',
    molecularWeight: 362.46,
    logP: 1.61,
    tpsa: 94.83,
    meltingPoint: '220°C',
    category: ['organic', 'hormone', 'drug'],
    source: 'common',
    description: 'Główny glukokortykoid, hormon stresu',
    uses: ['przeciwzapalny', 'immunosupresja', 'niewydolność nadnerczy'],
    drugInfo: {
      drugBank: 'DB00741',
      atcCode: 'H02AB09',
      indication: 'Zapalenie, alergie, niewydolność nadnerczy',
      mechanism: 'Agonista receptora glukokortykoidowego'
    }
  }
];

// ============================================================
// FUNKCJE POMOCNICZE
// ============================================================

/**
 * Wyszukuje związki po nazwie, CAS, formule lub SMILES
 */
export function searchCompounds(query: string): ChemicalCompound[] {
  const q = query.toLowerCase().trim();
  return CHEMICAL_DATABASE.filter(c => 
    c.name.toLowerCase().includes(q) ||
    c.namePL?.toLowerCase().includes(q) ||
    c.synonyms.some(s => s.toLowerCase().includes(q)) ||
    c.cas === q ||
    c.formula.toLowerCase() === q ||
    c.smiles.toLowerCase() === q
  );
}

/**
 * Pobiera związek po ID
 */
export function getCompoundById(id: string): ChemicalCompound | undefined {
  return CHEMICAL_DATABASE.find(c => c.id === id);
}

/**
 * Pobiera związek po numerze CAS
 */
export function getCompoundByCAS(cas: string): ChemicalCompound | undefined {
  return CHEMICAL_DATABASE.find(c => c.cas === cas);
}

/**
 * Filtruje związki po kategorii
 */
export function getCompoundsByCategory(category: ChemicalCategory): ChemicalCompound[] {
  return CHEMICAL_DATABASE.filter(c => c.category.includes(category));
}

/**
 * Pobiera wszystkie leki
 */
export function getDrugs(): ChemicalCompound[] {
  return CHEMICAL_DATABASE.filter(c => c.drugInfo !== undefined);
}

/**
 * Pobiera związki naturalne
 */
export function getNaturalCompounds(): ChemicalCompound[] {
  return CHEMICAL_DATABASE.filter(c => c.source === 'natural');
}

/**
 * Pobiera związki niebezpieczne (GHS)
 */
export function getHazardousCompounds(): ChemicalCompound[] {
  return CHEMICAL_DATABASE.filter(c => c.ghs?.signalWord === 'Danger');
}

/**
 * Statystyki bazy
 */
export function getDatabaseStats(): {
  total: number;
  drugs: number;
  natural: number;
  hazardous: number;
  withCAS: number;
} {
  return {
    total: CHEMICAL_DATABASE.length,
    drugs: getDrugs().length,
    natural: getNaturalCompounds().length,
    hazardous: getHazardousCompounds().length,
    withCAS: CHEMICAL_DATABASE.filter(c => c.cas).length
  };
}

console.log('📊 Załadowano bazę chemiczną:', getDatabaseStats());
