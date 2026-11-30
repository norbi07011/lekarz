/**
 * ROZSZERZENIE BAZY - LEKI I PRODUKTY NATURALNE
 * 
 * Źródła danych (publiczne, darmowe):
 * - ChEMBL (EBI) - dane bioaktywności
 * - DrugBank (open data) - leki i cele molekularne  
 * - Natural Products Atlas - metabolity wtórne
 * - COCONUT - produkty naturalne
 * - LOTUS - związki roślinne
 */

import { ChemicalCompound, ChemicalCategory } from './chemicalDatabase';

// ============================================================
// LEKI Z ChEMBL / DrugBank
// ============================================================

export const DRUGS_DATABASE: ChemicalCompound[] = [
  // ========== ANTYBIOTYKI ==========
  {
    id: 'penicillin_g',
    name: 'Penicillin G',
    namePL: 'Penicylina G (Benzylopenicylina)',
    synonyms: ['Benzylpenicillin', 'PCN G'],
    cas: '61-33-6',
    formula: 'C16H18N2O4S',
    smiles: 'CC1(C)S[C@@H]2[C@H](NC(=O)CC3=CC=CC=C3)C(=O)N2[C@H]1C(=O)O',
    molecularWeight: 334.39,
    logP: 1.83,
    tpsa: 112.01,
    meltingPoint: '214-217°C (rozkład)',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Pierwszy antybiotyk beta-laktamowy, odkryty przez Alexandra Fleminga w 1928',
    drugInfo: {
      drugBank: 'DB01053',
      atcCode: 'J01CE01',
      indication: 'Infekcje paciorkowcowe, kiła, błonica',
      mechanism: 'Inhibitor syntezy ściany komórkowej (wiąże PBP)'
    }
  },
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    namePL: 'Amoksycylina',
    synonyms: ['Amoxil', 'Ospamox'],
    cas: '26787-78-0',
    formula: 'C16H19N3O5S',
    smiles: 'CC1(C)S[C@@H]2[C@H](NC(=O)[C@H](N)C3=CC=C(O)C=C3)C(=O)N2[C@H]1C(=O)O',
    molecularWeight: 365.40,
    logP: 0.87,
    tpsa: 132.96,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Antybiotyk beta-laktamowy o szerokim spektrum działania',
    drugInfo: {
      drugBank: 'DB01060',
      atcCode: 'J01CA04',
      indication: 'Infekcje dróg oddechowych, moczowych, H. pylori',
      mechanism: 'Inhibitor syntezy ściany komórkowej bakterii'
    }
  },
  {
    id: 'ciprofloxacin',
    name: 'Ciprofloxacin',
    namePL: 'Cyprofloksacyna',
    synonyms: ['Cipro', 'Ciprobay'],
    cas: '85721-33-1',
    formula: 'C17H18FN3O3',
    smiles: 'OC(=O)C1=CN(C2CC2)C3=CC(N4CCNCC4)=C(F)C=C3C1=O',
    molecularWeight: 331.34,
    logP: 0.28,
    tpsa: 74.57,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Fluorochinolon II generacji, antybiotyk o szerokim spektrum',
    drugInfo: {
      drugBank: 'DB00537',
      atcCode: 'J01MA02',
      indication: 'Infekcje dróg moczowych, oddechowych, wąglik',
      mechanism: 'Inhibitor gyrazy DNA i topoizomerazy IV'
    }
  },
  {
    id: 'azithromycin',
    name: 'Azithromycin',
    namePL: 'Azytromycyna',
    synonyms: ['Zithromax', 'Sumamed', 'Z-Pack'],
    cas: '83905-01-5',
    formula: 'C38H72N2O12',
    smiles: 'CC[C@H]1OC(=O)[C@H](C)[C@@H](O[C@H]2C[C@@](C)(OC)[C@@H](O)[C@H](C)O2)[C@H](C)[C@@H](O[C@@H]3O[C@H](C)C[C@@H]([C@H]3O)N(C)C)[C@](C)(O)C[C@@H](C)CN(C)[C@H](C)[C@@H](O)[C@]1(C)O',
    molecularWeight: 748.98,
    logP: 4.02,
    tpsa: 180.08,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Makrolid, antybiotyk o długim czasie półtrwania',
    drugInfo: {
      drugBank: 'DB00207',
      atcCode: 'J01FA10',
      indication: 'Infekcje dróg oddechowych, skóry, chlamydia',
      mechanism: 'Inhibitor syntezy białek (wiąże 50S rybosomu)'
    }
  },
  {
    id: 'metronidazole',
    name: 'Metronidazole',
    namePL: 'Metronidazol',
    synonyms: ['Flagyl', 'Metrogyl'],
    cas: '443-48-1',
    formula: 'C6H9N3O3',
    smiles: 'CC1=NC=C(N1CCO)[N+](=O)[O-]',
    molecularWeight: 171.15,
    logP: -0.02,
    tpsa: 83.87,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Lek przeciwbakteryjny i przeciwpierwotniakowy',
    drugInfo: {
      drugBank: 'DB00916',
      atcCode: 'J01XD01',
      indication: 'Infekcje beztlenowcowe, rzęsistkowica, lamblioza',
      mechanism: 'Uszkodzenie DNA po redukcji grupy nitrowej'
    }
  },
  
  // ========== LEKI PRZECIWWIRUSOWE ==========
  {
    id: 'acyclovir',
    name: 'Acyclovir',
    namePL: 'Acyklowir',
    synonyms: ['Zovirax', 'Aciclovir'],
    cas: '59277-89-3',
    formula: 'C8H11N5O3',
    smiles: 'NC1=NC(=O)C2=C(N1)N(COCCO)C=N2',
    molecularWeight: 225.20,
    logP: -1.56,
    tpsa: 114.76,
    meltingPoint: '256.5°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Analog nukleozydowy, skuteczny przeciw HSV i VZV',
    drugInfo: {
      drugBank: 'DB00787',
      atcCode: 'J05AB01',
      indication: 'Opryszczka, półpasiec, ospa wietrzna',
      mechanism: 'Inhibitor polimerazy DNA wirusa po fosforylacji'
    }
  },
  {
    id: 'oseltamivir',
    name: 'Oseltamivir',
    namePL: 'Oseltamiwir',
    synonyms: ['Tamiflu'],
    cas: '196618-13-0',
    formula: 'C16H28N2O4',
    smiles: 'CCOC(=O)C1=C[C@@H](OC(CC)CC)[C@H](NC(C)=O)[C@@H](N)C1',
    molecularWeight: 312.40,
    logP: 1.08,
    tpsa: 90.65,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Inhibitor neuraminidazy, lek przeciwgrypowy',
    drugInfo: {
      drugBank: 'DB00198',
      atcCode: 'J05AH02',
      indication: 'Grypa typu A i B (leczenie i profilaktyka)',
      mechanism: 'Inhibitor neuraminidazy wirusa grypy'
    }
  },
  {
    id: 'remdesivir',
    name: 'Remdesivir',
    namePL: 'Remdesiwir',
    synonyms: ['Veklury', 'GS-5734'],
    cas: '1809249-37-3',
    formula: 'C27H35N6O8P',
    smiles: 'CCC(CC)COC(=O)[C@H](C)N[P@](=O)(OC1=CC=CC=C1)O[C@H]2[C@H](O)[C@@](C#N)(C3=CC=C4N(C=NC4=C3N)C2)C',
    molecularWeight: 602.58,
    logP: 1.91,
    tpsa: 201.14,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Prolek analogu adenozyny, szerokospektralny lek przeciwwirusowy',
    drugInfo: {
      drugBank: 'DB14761',
      atcCode: 'J05AB16',
      indication: 'COVID-19, Ebola (badania)',
      mechanism: 'Inhibitor RdRp (polimerazy RNA zależnej od RNA)'
    }
  },
  
  // ========== LEKI PRZECIWNOWOTWOROWE ==========
  {
    id: 'methotrexate',
    name: 'Methotrexate',
    namePL: 'Metotreksat',
    synonyms: ['MTX', 'Trexall'],
    cas: '59-05-2',
    formula: 'C20H22N8O5',
    smiles: 'CN(CC1=NC2=C(N=C1)N=C(N)N=C2N)C3=CC=C(C=C3)C(=O)N[C@@H](CCC(=O)O)C(=O)O',
    molecularWeight: 454.44,
    logP: -1.85,
    tpsa: 210.54,
    meltingPoint: '185-204°C',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      hazardClass: ['Carcinogenicity', 'Reproductive toxicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H301', 'H315', 'H319', 'H340', 'H360'],
    },
    description: 'Antymetabolit kwasu foliowego, lek cytostatyczny i immunosupresyjny',
    drugInfo: {
      drugBank: 'DB00563',
      atcCode: 'L01BA01',
      indication: 'Nowotwory, RZS, łuszczyca',
      mechanism: 'Inhibitor reduktazy dihydrofolianowej (DHFR)'
    }
  },
  {
    id: 'paclitaxel',
    name: 'Paclitaxel',
    namePL: 'Paklitaksel',
    synonyms: ['Taxol', 'Abraxane'],
    cas: '33069-62-4',
    formula: 'C47H51NO14',
    smiles: 'CC1=C2[C@H](C(=O)[C@@]3([C@H](C[C@@H]4[C@](C3[C@@H]([C@@](C2(C)C)(C[C@@H]1OC(=O)[C@@H]([C@H](C5=CC=CC=C5)NC(=O)C6=CC=CC=C6)O)O)OC(=O)C7=CC=CC=C7)(CO4)OC(=O)C)O)C)OC(=O)C',
    molecularWeight: 853.91,
    logP: 3.96,
    tpsa: 221.29,
    meltingPoint: '216-217°C',
    category: ['organic', 'drug', 'terpene'],
    source: 'natural',
    ghs: {
      hazardClass: ['Acute toxicity', 'Carcinogenicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
    },
    description: 'Taksan z kory cisu, lek przeciwnowotworowy',
    drugInfo: {
      drugBank: 'DB01229',
      atcCode: 'L01CD01',
      indication: 'Rak piersi, jajnika, płuc, mięsak Kaposiego',
      mechanism: 'Stabilizacja mikrotubul, blokada mitozy'
    }
  },
  {
    id: 'imatinib',
    name: 'Imatinib',
    namePL: 'Imatynib',
    synonyms: ['Gleevec', 'Glivec', 'STI-571'],
    cas: '152459-95-5',
    formula: 'C29H31N7O',
    smiles: 'CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CN=CC=C5',
    molecularWeight: 493.60,
    logP: 3.50,
    tpsa: 86.28,
    meltingPoint: '211-213°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Pierwszy celowany inhibitor kinazy tyrozynowej',
    drugInfo: {
      drugBank: 'DB00619',
      atcCode: 'L01EA01',
      indication: 'CML, GIST, ALL Ph+',
      mechanism: 'Inhibitor kinazy tyrozynowej BCR-ABL'
    }
  },
  
  // ========== LEKI PRZECIWDEPRESYJNE ==========
  {
    id: 'fluoxetine',
    name: 'Fluoxetine',
    namePL: 'Fluoksetyna',
    synonyms: ['Prozac', 'Sarafem'],
    cas: '54910-89-3',
    formula: 'C17H18F3NO',
    smiles: 'CNCCC(C1=CC=CC=C1)OC2=CC=C(C=C2)C(F)(F)F',
    molecularWeight: 309.33,
    logP: 4.05,
    tpsa: 21.26,
    meltingPoint: '158-160°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Pierwszy SSRI, rewolucja w leczeniu depresji',
    drugInfo: {
      drugBank: 'DB00472',
      atcCode: 'N06AB03',
      indication: 'Depresja, OCD, bulimia, PTSD',
      mechanism: 'Selektywny inhibitor wychwytu zwrotnego serotoniny (SSRI)'
    }
  },
  {
    id: 'sertraline',
    name: 'Sertraline',
    namePL: 'Sertralina',
    synonyms: ['Zoloft', 'Lustral'],
    cas: '79617-96-2',
    formula: 'C17H17Cl2N',
    smiles: 'CN[C@H]1CC[C@@H](C2=CC(Cl)=C(Cl)C=C12)C3=CC=CC=C3',
    molecularWeight: 306.23,
    logP: 5.29,
    tpsa: 12.03,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'SSRI, jeden z najczęściej przepisywanych antydepresantów',
    drugInfo: {
      drugBank: 'DB01104',
      atcCode: 'N06AB06',
      indication: 'Depresja, lęk uogólniony, PTSD, OCD',
      mechanism: 'Selektywny inhibitor wychwytu zwrotnego serotoniny'
    }
  },
  {
    id: 'venlafaxine',
    name: 'Venlafaxine',
    namePL: 'Wenlafaksyna',
    synonyms: ['Effexor', 'Efectin'],
    cas: '93413-69-5',
    formula: 'C17H27NO2',
    smiles: 'COC1=CC=C(C=C1)[C@H](CN(C)C)C2(CCCCC2)O',
    molecularWeight: 277.40,
    logP: 3.20,
    tpsa: 32.70,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'SNRI - inhibitor wychwytu serotoniny i noradrenaliny',
    drugInfo: {
      drugBank: 'DB00285',
      atcCode: 'N06AX16',
      indication: 'Depresja, lęk uogólniony, fobia społeczna',
      mechanism: 'Inhibitor wychwytu zwrotnego serotoniny i noradrenaliny (SNRI)'
    }
  },
  
  // ========== LEKI NASERCOWE ==========
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    namePL: 'Atorwastatyna',
    synonyms: ['Lipitor', 'Sortis', 'Tulip'],
    cas: '134523-00-5',
    formula: 'C33H35FN2O5',
    smiles: 'CC(C)C1=C(C(=C(N1CCC(CC(CC(=O)O)O)O)C2=CC=C(C=C2)F)C3=CC=CC=C3)C(=O)NC4=CC=CC=C4',
    molecularWeight: 558.64,
    logP: 6.36,
    tpsa: 111.79,
    meltingPoint: '159.2-160.7°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Najczęściej stosowana statyna na świecie',
    drugInfo: {
      drugBank: 'DB01076',
      atcCode: 'C10AA05',
      indication: 'Hipercholesterolemia, profilaktyka sercowo-naczyniowa',
      mechanism: 'Inhibitor reduktazy HMG-CoA'
    }
  },
  {
    id: 'metoprolol',
    name: 'Metoprolol',
    namePL: 'Metoprolol',
    synonyms: ['Lopressor', 'Betaloc'],
    cas: '51384-51-1',
    formula: 'C15H25NO3',
    smiles: 'CC(C)NCC(COC1=CC=C(C=C1)CCOC)O',
    molecularWeight: 267.36,
    logP: 1.88,
    tpsa: 50.72,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Selektywny beta-bloker, kardioselektywny',
    drugInfo: {
      drugBank: 'DB00264',
      atcCode: 'C07AB02',
      indication: 'Nadciśnienie, niewydolność serca, arytmie',
      mechanism: 'Selektywny antagonista receptorów β1-adrenergicznych'
    }
  },
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    namePL: 'Lizynopryl',
    synonyms: ['Zestril', 'Prinivil'],
    cas: '83915-83-7',
    formula: 'C21H31N3O5',
    smiles: 'NCCCC[C@H](N[C@@H](CCC1=CC=CC=C1)C(=O)O)C(=O)N2CCC[C@H]2C(=O)O',
    molecularWeight: 405.49,
    logP: -0.85,
    tpsa: 132.96,
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Inhibitor ACE, nie wymaga aktywacji wątrobowej',
    drugInfo: {
      drugBank: 'DB00722',
      atcCode: 'C09AA03',
      indication: 'Nadciśnienie, niewydolność serca, post-MI',
      mechanism: 'Inhibitor konwertazy angiotensyny (ACE)'
    }
  },
  {
    id: 'warfarin',
    name: 'Warfarin',
    namePL: 'Warfaryna',
    synonyms: ['Coumadin', 'Marevan'],
    cas: '81-81-2',
    formula: 'C19H16O4',
    smiles: 'CC(=O)CC(C1=CC=CC=C1)C2=C(O)C3=CC=CC=C3OC2=O',
    molecularWeight: 308.33,
    logP: 2.70,
    tpsa: 63.60,
    meltingPoint: '161°C',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      hazardClass: ['Acute toxicity', 'Reproductive toxicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H300', 'H360'],
    },
    description: 'Doustny antykoagulant kumarynowy',
    drugInfo: {
      drugBank: 'DB00682',
      atcCode: 'B01AA03',
      indication: 'Zakrzepica żylna, migotanie przedsionków, protezy zastawkowe',
      mechanism: 'Antagonista witaminy K (VKORC1)'
    }
  },
  
  // ========== LEKI PRZECIWCUKRZYCOWE ==========
  {
    id: 'metformin',
    name: 'Metformin',
    namePL: 'Metformina',
    synonyms: ['Glucophage', 'Siofor'],
    cas: '657-24-9',
    formula: 'C4H11N5',
    smiles: 'CN(C)C(=N)NC(=N)N',
    molecularWeight: 129.16,
    logP: -1.43,
    tpsa: 91.49,
    meltingPoint: '223-226°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Lek pierwszego rzutu w cukrzycy typu 2',
    drugInfo: {
      drugBank: 'DB00331',
      atcCode: 'A10BA02',
      indication: 'Cukrzyca typu 2, PCOS, prediabetes',
      mechanism: 'Aktywator AMPK, hamowanie glukoneogenezy wątrobowej'
    }
  },
  {
    id: 'insulin_glargine',
    name: 'Insulin glargine',
    namePL: 'Insulina glargina',
    synonyms: ['Lantus', 'Toujeo', 'Basaglar'],
    cas: '160337-95-1',
    formula: 'C267H404N72O78S6',
    smiles: 'Białko - zbyt złożone dla SMILES',
    molecularWeight: 6063.00,
    category: ['organic', 'drug', 'hormone'],
    source: 'drug',
    description: 'Długodziałający analog insuliny ludzkiej',
    drugInfo: {
      drugBank: 'DB00047',
      atcCode: 'A10AE04',
      indication: 'Cukrzyca typu 1 i 2',
      mechanism: 'Agonista receptora insulinowego'
    }
  },
  
  // ========== LEKI PRZECIWPADACZKOWE ==========
  {
    id: 'valproic_acid',
    name: 'Valproic acid',
    namePL: 'Kwas walproinowy',
    synonyms: ['Depakote', 'Depakene', 'Convulex'],
    cas: '99-66-1',
    formula: 'C8H16O2',
    smiles: 'CCCC(CCC)C(=O)O',
    molecularWeight: 144.21,
    logP: 2.75,
    tpsa: 37.30,
    boilingPoint: '222°C',
    category: ['organic', 'drug'],
    source: 'drug',
    ghs: {
      hazardClass: ['Reproductive toxicity'],
      pictograms: ['GHS07', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H302', 'H360D'],
    },
    description: 'Lek przeciwpadaczkowy o szerokim spektrum, stabilizator nastroju',
    drugInfo: {
      drugBank: 'DB00313',
      atcCode: 'N03AG01',
      indication: 'Padaczka, choroba afektywna dwubiegunowa, migrena',
      mechanism: 'Wzrost GABA, blokada kanałów Na+, inhibicja HDAC'
    }
  },
  {
    id: 'levetiracetam',
    name: 'Levetiracetam',
    namePL: 'Lewetyracetam',
    synonyms: ['Keppra'],
    cas: '102767-28-2',
    formula: 'C8H14N2O2',
    smiles: 'CC[C@H](C(=O)N)N1CCCC1=O',
    molecularWeight: 170.21,
    logP: -0.64,
    tpsa: 63.40,
    meltingPoint: '115-119°C',
    category: ['organic', 'drug'],
    source: 'drug',
    description: 'Nowoczesny lek przeciwpadaczkowy o unikalnym mechanizmie',
    drugInfo: {
      drugBank: 'DB01202',
      atcCode: 'N03AX14',
      indication: 'Padaczka ogniskowa i uogólniona',
      mechanism: 'Wiązanie z białkiem SV2A pęcherzyków synaptycznych'
    }
  }
];

// ============================================================
// PRODUKTY NATURALNE (COCONUT/LOTUS/Natural Products Atlas)
// ============================================================

export const NATURAL_PRODUCTS_DATABASE: ChemicalCompound[] = [
  // ========== TERPENY ==========
  {
    id: 'limonene',
    name: '(R)-Limonene',
    namePL: 'Limonen',
    synonyms: ['D-Limonene', 'Dipentene'],
    cas: '5989-27-5',
    formula: 'C10H16',
    smiles: 'CC1=CCC(CC1)C(=C)C',
    molecularWeight: 136.23,
    logP: 4.38,
    tpsa: 0,
    boilingPoint: '176°C',
    density: 0.84,
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Monoterpen, główny składnik olejku pomarańczowego',
    uses: ['aromat', 'rozpuszczalnik ekologiczny', 'składnik kosmetyków']
  },
  {
    id: 'beta_caryophyllene',
    name: 'β-Caryophyllene',
    namePL: 'β-Kariofilen',
    synonyms: ['BCP', 'Trans-caryophyllene'],
    cas: '87-44-5',
    formula: 'C15H24',
    smiles: 'CC1=CCC2C(C1)C2(C)CCC=C(C)C',
    molecularWeight: 204.35,
    logP: 4.73,
    tpsa: 0,
    boilingPoint: '262°C',
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Seskwiterpen z czarnego pieprzu i konopi, agonista CB2',
    uses: ['aromat', 'przeciwzapalny', 'antyoksydant']
  },
  {
    id: 'linalool',
    name: 'Linalool',
    namePL: 'Linalol',
    synonyms: ['Linalyl alcohol', '3,7-Dimethylocta-1,6-dien-3-ol'],
    cas: '78-70-6',
    formula: 'C10H18O',
    smiles: 'CC(=CCCC(C)(C=C)O)C',
    molecularWeight: 154.25,
    logP: 2.97,
    tpsa: 20.23,
    boilingPoint: '198°C',
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Monoterpenol z lawendy, o działaniu uspokajającym',
    uses: ['perfumeria', 'aromaterapia', 'środki owadobójcze']
  },
  {
    id: 'menthol',
    name: 'Menthol',
    namePL: 'Mentol',
    synonyms: ['Peppermint camphor', 'L-Menthol'],
    cas: '2216-51-5',
    formula: 'C10H20O',
    smiles: 'C[C@H]1CC[C@@H](C(C)C)[C@H](O)C1',
    molecularWeight: 156.27,
    logP: 3.20,
    tpsa: 20.23,
    meltingPoint: '42-45°C',
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Monoterpenol z mięty, uczucie chłodu przez aktywację TRPM8',
    uses: ['farmaceutyki', 'kosmetyki', 'przemysł spożywczy']
  },
  {
    id: 'thymol',
    name: 'Thymol',
    namePL: 'Tymol',
    synonyms: ['2-Isopropyl-5-methylphenol'],
    cas: '89-83-8',
    formula: 'C10H14O',
    smiles: 'CC(C)C1=CC(C)=CC=C1O',
    molecularWeight: 150.22,
    logP: 3.30,
    tpsa: 20.23,
    meltingPoint: '49-51°C',
    category: ['organic', 'terpene', 'phenolic'],
    source: 'natural',
    description: 'Fenolowy monoterpen z tymianku, silny antyseptyk',
    uses: ['antyseptyk', 'środki do płukania jamy ustnej', 'konserwant']
  },
  {
    id: 'camphor',
    name: 'Camphor',
    namePL: 'Kamfora',
    synonyms: ['2-Bornanone', '1,7,7-Trimethylbicyclo[2.2.1]heptan-2-one'],
    cas: '76-22-2',
    formula: 'C10H16O',
    smiles: 'CC1(C2CCC1(C(=O)C2)C)C',
    molecularWeight: 152.23,
    logP: 2.38,
    tpsa: 17.07,
    meltingPoint: '175-177°C',
    category: ['organic', 'terpene'],
    source: 'natural',
    ghs: {
      hazardClass: ['Flammable solid', 'Acute toxicity'],
      pictograms: ['GHS02', 'GHS07'],
      signalWord: 'Danger',
    },
    description: 'Bicykliczny monoterpen z drzewa kamforowego',
    uses: ['maści rozgrzewające', 'środki przeciwświądowe', 'plastyfikator']
  },
  
  // ========== FLAWONOIDY ==========
  {
    id: 'kaempferol',
    name: 'Kaempferol',
    namePL: 'Kemferol',
    synonyms: ['3,5,7-Trihydroxy-2-(4-hydroxyphenyl)-4H-chromen-4-one'],
    cas: '520-18-3',
    formula: 'C15H10O6',
    smiles: 'OC1=CC=C(C=C1)C2=C(O)C(=O)C3=C(O)C=C(O)C=C3O2',
    molecularWeight: 286.24,
    logP: 1.90,
    tpsa: 111.13,
    meltingPoint: '276-278°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Flawonol z brokułów, jabłek, herbaty - silny antyoksydant',
    uses: ['suplementacja', 'barwnik naturalny', 'badania przeciwnowotworowe']
  },
  {
    id: 'luteolin',
    name: 'Luteolin',
    namePL: 'Luteolina',
    synonyms: ["3',4',5,7-Tetrahydroxyflavone"],
    cas: '491-70-3',
    formula: 'C15H10O6',
    smiles: 'OC1=CC(O)=C2C(=O)C=C(OC2=C1)C3=CC(O)=C(O)C=C3',
    molecularWeight: 286.24,
    logP: 2.53,
    tpsa: 111.13,
    meltingPoint: '328-330°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Flawon z pietruszki, selera i mięty',
    uses: ['przeciwzapalny', 'neuroprotekcyjny', 'badania antynowotworowe']
  },
  {
    id: 'apigenin',
    name: 'Apigenin',
    namePL: 'Apigenina',
    synonyms: ['4\',5,7-Trihydroxyflavone'],
    cas: '520-36-5',
    formula: 'C15H10O5',
    smiles: 'OC1=CC=C(C=C1)C2=CC(=O)C3=C(O)C=C(O)C=C3O2',
    molecularWeight: 270.24,
    logP: 2.92,
    tpsa: 90.90,
    meltingPoint: '345-350°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Flawon z rumianku, pietruszki - działanie uspokajające',
    uses: ['sedatywny (receptor GABA)', 'przeciwzapalny', 'badania onkologiczne']
  },
  {
    id: 'naringenin',
    name: 'Naringenin',
    namePL: 'Naringenina',
    synonyms: ['4\',5,7-Trihydroxyflavanone'],
    cas: '480-41-1',
    formula: 'C15H12O5',
    smiles: 'OC1=CC=C(C=C1)[C@@H]2CC(=O)C3=C(O)C=C(O)C=C3O2',
    molecularWeight: 272.25,
    logP: 2.52,
    tpsa: 86.99,
    meltingPoint: '251°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Flawanonina z grejpfrutów, odpowiada za gorzki smak',
    uses: ['antyoksydant', 'hepatoprotekcyjny', 'interakcje z lekami (CYP3A4)']
  },
  {
    id: 'hesperidin',
    name: 'Hesperidin',
    namePL: 'Hesperydyna',
    synonyms: ['Citrinin', 'Hesperidin chalcone'],
    cas: '520-26-3',
    formula: 'C28H34O15',
    smiles: 'C[C@H]1[C@@H]([C@H]([C@H]([C@@H](O1)OC2=CC(=C3C(=O)C[C@H](OC3=C2)C4=CC(=C(C=C4)OC)O)O)O)O)O[C@H]5[C@@H]([C@H]([C@@H]([C@H](O5)CO)O)O)O',
    molecularWeight: 610.56,
    logP: -0.31,
    tpsa: 234.29,
    meltingPoint: '250-255°C',
    category: ['organic', 'flavonoid'],
    source: 'natural',
    description: 'Flawanonowy glikozyd z cytrusów, witamina P',
    uses: ['niewydolność żylna', 'hemoroidy', 'wzmocnienie naczyń']
  },
  
  // ========== ALKALOIDY ==========
  {
    id: 'berberine',
    name: 'Berberine',
    namePL: 'Berberyna',
    synonyms: ['Berberine chloride', 'Natural Yellow 18'],
    cas: '2086-83-1',
    formula: 'C20H18NO4+',
    smiles: 'COC1=CC2=C(C=C1OC)C3=C([N+]4=C2C=CC5=CC6=C(OCO6)C=C45)C=CC(OC)=C3',
    molecularWeight: 336.36,
    logP: -1.50,
    tpsa: 40.80,
    meltingPoint: '145°C',
    category: ['organic', 'alkaloid'],
    source: 'natural',
    description: 'Alkaloid izochinolinowy z berberysów, żółty barwnik',
    uses: ['cukrzyca typu 2', 'hiperlipidemia', 'infekcje przewodu pokarmowego']
  },
  {
    id: 'piperine',
    name: 'Piperine',
    namePL: 'Piperyna',
    synonyms: ['Bioperine', '1-Piperoylpiperidine'],
    cas: '94-62-2',
    formula: 'C17H19NO3',
    smiles: 'O=C(/C=C/C=C/C1=CC2=C(OCO2)C=C1)N3CCCCC3',
    molecularWeight: 285.34,
    logP: 2.25,
    tpsa: 38.77,
    meltingPoint: '128-130°C',
    category: ['organic', 'alkaloid'],
    source: 'natural',
    description: 'Alkaloid z pieprzu, odpowiada za ostry smak',
    uses: ['zwiększa biodostępność (inhibitor CYP3A4, P-gp)', 'termogeneza']
  },
  {
    id: 'theobromine',
    name: 'Theobromine',
    namePL: 'Teobromina',
    synonyms: ['3,7-Dimethylxanthine', 'Xantheose'],
    cas: '83-67-0',
    formula: 'C7H8N4O2',
    smiles: 'CN1C=NC2=C1C(=O)NC(=O)N2C',
    molecularWeight: 180.16,
    logP: -0.78,
    tpsa: 67.23,
    meltingPoint: '357°C',
    category: ['organic', 'alkaloid'],
    source: 'natural',
    description: 'Alkaloid ksantynowy z kakao, słabszy niż kofeina',
    uses: ['czekolada', 'słaby stymulant', 'diuretyk', 'rozszerzenie oskrzeli']
  },
  {
    id: 'colchicine',
    name: 'Colchicine',
    namePL: 'Kolchicyna',
    synonyms: ['Colcrys'],
    cas: '64-86-8',
    formula: 'C22H25NO6',
    smiles: 'COC1=CC2=C(C(=C1)OC)[C@H](CC3=CC(=O)C(=CC=C23)OC)NC(=O)C',
    molecularWeight: 399.44,
    logP: 1.30,
    tpsa: 83.09,
    meltingPoint: '155-157°C',
    category: ['organic', 'alkaloid', 'drug'],
    source: 'natural',
    ghs: {
      hazardClass: ['Acute toxicity', 'Reproductive toxicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
      hStatements: ['H300', 'H310', 'H360'],
    },
    description: 'Alkaloid z zimowitu jesiennego, lek na dnę moczanową',
    drugInfo: {
      drugBank: 'DB01394',
      atcCode: 'M04AC01',
      indication: 'Dna moczanowa, choroba Behçeta, gorączka śródziemnomorska',
      mechanism: 'Inhibitor polimeryzacji tubuliny'
    }
  },
  {
    id: 'vincristine',
    name: 'Vincristine',
    namePL: 'Winkrystyna',
    synonyms: ['Oncovin', 'Leurocristine'],
    cas: '57-22-7',
    formula: 'C46H56N4O10',
    smiles: 'CCC1(CC2CC(C3=C(CCN(C2)C1)C4=CC=CC=C4N3)(C5=C(C=C6C(=C5)[C@]78CCN9[C@H]7[C@@](C=CC9)([C@H]([C@@]([C@@H]8N6C=O)(C(=O)OC)O)OC(=O)C)CC)OC)C(=O)OC)O',
    molecularWeight: 824.96,
    logP: 2.82,
    tpsa: 171.18,
    category: ['organic', 'alkaloid', 'drug'],
    source: 'natural',
    ghs: {
      hazardClass: ['Carcinogenicity', 'Reproductive toxicity'],
      pictograms: ['GHS06', 'GHS08'],
      signalWord: 'Danger',
    },
    description: 'Alkaloid barwinka, lek przeciwnowotworowy',
    drugInfo: {
      drugBank: 'DB00541',
      atcCode: 'L01CA02',
      indication: 'Białaczki, chłoniaki, guzy lite u dzieci',
      mechanism: 'Inhibitor polimeryzacji tubuliny, zatrzymanie mitozy'
    }
  },
  
  // ========== POLIFENOLE ==========
  {
    id: 'gallic_acid',
    name: 'Gallic acid',
    namePL: 'Kwas galusowy',
    synonyms: ['3,4,5-Trihydroxybenzoic acid'],
    cas: '149-91-7',
    formula: 'C7H6O5',
    smiles: 'OC(=O)C1=CC(O)=C(O)C(O)=C1',
    molecularWeight: 170.12,
    logP: 0.70,
    tpsa: 97.99,
    meltingPoint: '250°C (rozkład)',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Kwas fenolowy, prekursor tanin',
    uses: ['antyoksydant', 'przemysł garbarki', 'atramenty']
  },
  {
    id: 'ellagic_acid',
    name: 'Ellagic acid',
    namePL: 'Kwas elagowy',
    synonyms: ['Benzoaric acid', 'Lagistase'],
    cas: '476-66-4',
    formula: 'C14H6O8',
    smiles: 'OC1=CC2=C3C(=C1O)OC(=O)C4=CC(O)=C(O)C(=C34)C(=O)O2',
    molecularWeight: 302.19,
    logP: 1.05,
    tpsa: 141.34,
    meltingPoint: '>360°C',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Polifenol z malin, truskawek, granatów',
    uses: ['antyoksydant', 'badania przeciwnowotworowe', 'suplementacja']
  },
  {
    id: 'chlorogenic_acid',
    name: 'Chlorogenic acid',
    namePL: 'Kwas chlorogenowy',
    synonyms: ['5-O-Caffeoylquinic acid', 'CGA'],
    cas: '327-97-9',
    formula: 'C16H18O9',
    smiles: 'O[C@@H]1[C@H](OC(=O)/C=C/C2=CC(O)=C(O)C=C2)C[C@@](O)(C(=O)O)C[C@H]1O',
    molecularWeight: 354.31,
    logP: -0.36,
    tpsa: 164.75,
    meltingPoint: '207-209°C',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Główny polifenol kawy, silny antyoksydant',
    uses: ['suplementy odchudzające', 'antyoksydant', 'ochrona wątroby']
  },
  {
    id: 'rosmarinic_acid',
    name: 'Rosmarinic acid',
    namePL: 'Kwas rozmarynowy',
    synonyms: ['Rosemary acid'],
    cas: '20283-92-5',
    formula: 'C18H16O8',
    smiles: 'O[C@@H](CC1=CC(O)=C(O)C=C1)C(=O)O/C=C/C2=CC(O)=C(O)C=C2',
    molecularWeight: 360.31,
    logP: 1.82,
    tpsa: 144.52,
    meltingPoint: '171-175°C',
    category: ['organic', 'phenolic'],
    source: 'natural',
    description: 'Ester kwasu kawowego, główny polifenol rozmarynu',
    uses: ['przeciwzapalny', 'antyalergiczny', 'konserwant naturalny']
  },
  
  // ========== GLIKOZYDY ==========
  {
    id: 'stevioside',
    name: 'Stevioside',
    namePL: 'Stewiozyd',
    synonyms: ['Stevia sweetener'],
    cas: '57817-89-7',
    formula: 'C38H60O18',
    smiles: 'C[C@]12CCC[C@@](C)(C1CC[C@]3(C2CC=C4[C@@]3(CC[C@@H]([C@H]4C)O[C@H]5[C@@H]([C@H]([C@@H]([C@H](O5)CO)O)O)O[C@H]6[C@@H]([C@H]([C@@H]([C@H](O6)CO)O)O)O)C)C(=O)O[C@H]7[C@@H]([C@H]([C@@H]([C@H](O7)CO)O)O)O)C',
    molecularWeight: 804.87,
    logP: -1.90,
    tpsa: 283.06,
    meltingPoint: '196-198°C',
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Diterpenowy glikozyd ze stewii, 300x słodszy od cukru',
    uses: ['słodzik naturalny E960', 'bez kalorii', 'bezpieczny dla diabetyków']
  },
  {
    id: 'glycyrrhizin',
    name: 'Glycyrrhizin',
    namePL: 'Glicyryzyna',
    synonyms: ['Glycyrrhizic acid', 'Licorice extract'],
    cas: '1405-86-3',
    formula: 'C42H62O16',
    smiles: 'Zbyt złożone - triterpenowy glikozyd',
    molecularWeight: 822.93,
    logP: 2.80,
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Triterpenowy saponin z lukrecji, 50x słodszy od cukru',
    uses: ['słodzik E958', 'wrzody żołądka', 'kaszel - wykrztuśny']
  },
  {
    id: 'ginsenoside_rg1',
    name: 'Ginsenoside Rg1',
    namePL: 'Ginsenozyd Rg1',
    synonyms: ['Panaxoside Rg1'],
    cas: '22427-39-0',
    formula: 'C42H72O14',
    smiles: 'Triterpenowy saponin - zbyt złożony',
    molecularWeight: 801.01,
    logP: 1.20,
    category: ['organic', 'terpene'],
    source: 'natural',
    description: 'Główny aktywny składnik żeń-szenia',
    uses: ['adaptogen', 'poprawa funkcji poznawczych', 'antyoksydant']
  }
];

// ============================================================
// POŁĄCZONA BAZA
// ============================================================

import { CHEMICAL_DATABASE as BASE_DATABASE } from './chemicalDatabase';

export const FULL_CHEMICAL_DATABASE: ChemicalCompound[] = [
  ...BASE_DATABASE,
  ...DRUGS_DATABASE,
  ...NATURAL_PRODUCTS_DATABASE
];

// ============================================================
// FUNKCJE WYSZUKIWANIA
// ============================================================

/**
 * Wyszukuje we wszystkich bazach
 */
export function searchAllDatabases(query: string): ChemicalCompound[] {
  const q = query.toLowerCase().trim();
  return FULL_CHEMICAL_DATABASE.filter(c => 
    c.name.toLowerCase().includes(q) ||
    c.namePL?.toLowerCase().includes(q) ||
    c.synonyms.some(s => s.toLowerCase().includes(q)) ||
    c.cas === q ||
    c.formula.toLowerCase() === q
  );
}

/**
 * Pobiera tylko leki (z DrugBank info)
 */
export function getAllDrugs(): ChemicalCompound[] {
  return FULL_CHEMICAL_DATABASE.filter(c => c.drugInfo !== undefined);
}

/**
 * Pobiera produkty naturalne
 */
export function getAllNaturalProducts(): ChemicalCompound[] {
  return FULL_CHEMICAL_DATABASE.filter(c => c.source === 'natural');
}

/**
 * Pobiera związki po kategorii chemicznej
 */
export function getByCategory(category: ChemicalCategory): ChemicalCompound[] {
  return FULL_CHEMICAL_DATABASE.filter(c => c.category.includes(category));
}

/**
 * Statystyki rozszerzonej bazy
 */
export function getExtendedDatabaseStats() {
  const stats = {
    total: FULL_CHEMICAL_DATABASE.length,
    baseDrugs: BASE_DATABASE.filter(c => c.drugInfo).length,
    extendedDrugs: DRUGS_DATABASE.length,
    naturalProducts: NATURAL_PRODUCTS_DATABASE.length,
    withCAS: FULL_CHEMICAL_DATABASE.filter(c => c.cas).length,
    categories: {
      alkaloids: FULL_CHEMICAL_DATABASE.filter(c => c.category.includes('alkaloid')).length,
      flavonoids: FULL_CHEMICAL_DATABASE.filter(c => c.category.includes('flavonoid')).length,
      terpenes: FULL_CHEMICAL_DATABASE.filter(c => c.category.includes('terpene')).length,
      phenolics: FULL_CHEMICAL_DATABASE.filter(c => c.category.includes('phenolic')).length,
    }
  };
  
  console.log('📊 Rozszerzona baza chemiczna:');
  console.log(`   Total: ${stats.total} związków`);
  console.log(`   Leki: ${stats.baseDrugs + stats.extendedDrugs}`);
  console.log(`   Produkty naturalne: ${stats.naturalProducts}`);
  console.log(`   Z numerem CAS: ${stats.withCAS}`);
  
  return stats;
}

// Auto-log przy imporcie
getExtendedDatabaseStats();
