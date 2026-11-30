// ===== BAZA WIEDZY MEDYCZNEJ =====
// Choroby, patogeny, skuteczne terapie (naturalne i syntetyczne)
// Źródła: WHO, CDC, PubMed, Cochrane Database

// =====================
// TYPY
// =====================

export interface Pathogen {
  id: string;
  name: string;
  nameLatin: string;
  type: 'bacteria' | 'virus' | 'fungus' | 'parasite' | 'prion';
  description: string;
  diseases: string[];  // ID chorób które wywołuje
  weaknesses: string[];  // Co go zabija/hamuje
  resistances: string[];  // Na co jest odporny
  naturalEnemies: string[];  // Naturalne substancje skuteczne przeciwko
  syntheticEnemies: string[];  // Leki syntetyczne skuteczne
  optimalConditions: {
    temperature?: string;
    pH?: string;
    oxygen?: 'aerobic' | 'anaerobic' | 'facultative';
  };
}

export interface Disease {
  id: string;
  name: string;
  nameEN: string;
  icd10?: string;  // Kod ICD-10
  category: DiseaseCategory;
  pathogens: string[];  // ID patogenów (jeśli zakaźna)
  description: string;
  symptoms: string[];
  
  // KLUCZOWE - czy jest wyleczalna definitywnie
  curability: 'curable' | 'manageable' | 'incurable';
  curabilityDetails: string;
  
  // Skuteczne terapie
  definitiveСures: TherapyInfo[];  // Terapie prowadzące do WYLECZENIA
  symptomManagement: TherapyInfo[];  // Terapie łagodzące objawy
  
  // Związki naturalne skuteczne
  naturalRemedies: NaturalRemedy[];
  
  // Leki syntetyczne
  syntheticDrugs: SyntheticDrug[];
  
  // Profilaktyka
  prevention: string[];
  
  // Badania naukowe
  researchLinks?: string[];
}

export interface TherapyInfo {
  name: string;
  type: 'natural' | 'synthetic' | 'procedure' | 'lifestyle';
  effectiveness: 'proven' | 'probable' | 'experimental';
  mechanism: string;
  evidence: string;  // Poziom dowodów naukowych
}

export interface NaturalRemedy {
  compoundId?: string;  // Referencja do ACTIVE_COMPOUNDS
  name: string;
  source: string;  // Roślina lub inne źródło
  mechanism: string;
  effectiveness: 'high' | 'moderate' | 'low';
  dosage?: string;
  evidence: string;
  studies?: string[];  // PMID lub DOI badań
}

export interface SyntheticDrug {
  name: string;
  activeSubstance: string;
  class: string;
  mechanism: string;
  effectiveness: 'high' | 'moderate' | 'low';
  sideEffects: string[];
}

export type DiseaseCategory = 
  | 'infectious_bacterial'
  | 'infectious_viral'
  | 'infectious_fungal'
  | 'infectious_parasitic'
  | 'autoimmune'
  | 'metabolic'
  | 'cardiovascular'
  | 'neurological'
  | 'cancer'
  | 'genetic'
  | 'digestive'
  | 'respiratory'
  | 'skin'
  | 'mental';

// =====================
// BAZA PATOGENÓW
// =====================

export const PATHOGENS: Record<string, Pathogen> = {
  // ===== BAKTERIE =====
  'helicobacter_pylori': {
    id: 'helicobacter_pylori',
    name: 'Helicobacter pylori',
    nameLatin: 'Helicobacter pylori',
    type: 'bacteria',
    description: 'Gram-ujemna bakteria kolonizująca żołądek. Główna przyczyna wrzodów żołądka i dwunastnicy. Czynnik ryzyka raka żołądka.',
    diseases: ['peptic_ulcer', 'gastritis', 'stomach_cancer'],
    weaknesses: [
      'Niskie pH < 2 (paradoksalnie - produkuje ureazę dla ochrony)',
      'Antybiotyki: klarytromycyna, amoksycylina, metronidazol',
      'Związki bizmutowe',
      'Laktoferyna',
      'Sulforafan (brokuły)'
    ],
    resistances: ['Kwas żołądkowy (dzięki ureazie)', 'Niektóre antybiotyki (narastająca oporność)'],
    naturalEnemies: [
      'Sulforafan (brokuły) - udowodnione działanie bakteriobójcze',
      'Allicyna (czosnek) - hamuje wzrost',
      'Olej z czarnuszki - działanie anty-H.pylori',
      'Miód Manuka - działanie bakteriostatyczne',
      'Żurawina - zapobiega adhezji',
      'Probiotyki Lactobacillus - konkurencja',
      'Kurkumina - hamuje ureazę',
      'Ekstrakt z lukrecji (DGL)'
    ],
    syntheticEnemies: ['Klarytromycyna', 'Amoksycylina', 'Metronidazol', 'Levofloksacyna', 'Sole bizmutu'],
    optimalConditions: {
      pH: '6.0-7.0 (mikroaerofilna)',
      oxygen: 'facultative'
    }
  },

  'staphylococcus_aureus': {
    id: 'staphylococcus_aureus',
    name: 'Gronkowiec złocisty',
    nameLatin: 'Staphylococcus aureus',
    type: 'bacteria',
    description: 'Gram-dodatnia bakteria, częsty patogen skóry i tkanek miękkich. Szczepy MRSA są oporne na metycylinę.',
    diseases: ['skin_infections', 'pneumonia', 'sepsis', 'endocarditis'],
    weaknesses: [
      'Wankomycyna',
      'Daptomycyna',
      'Linezolid',
      'Temperatury > 60°C',
      'Niektóre olejki eteryczne'
    ],
    resistances: ['MRSA - oporny na beta-laktamy', 'Penicylina (większość szczepów)'],
    naturalEnemies: [
      'Olejek z drzewa herbacianego (Tea Tree Oil)',
      'Allicyna (czosnek)',
      'Miód Manuka (metyloglioksal)',
      'Oregano (karwakrol, tymol)',
      'Eukaliptus',
      'Propolis',
      'Berberyna',
      'Olejek cynamonowy'
    ],
    syntheticEnemies: ['Wankomycyna', 'Daptomycyna', 'Linezolid', 'Kloksacylina (nie-MRSA)'],
    optimalConditions: {
      temperature: '30-37°C',
      pH: '7.0-7.5',
      oxygen: 'facultative'
    }
  },

  'escherichia_coli': {
    id: 'escherichia_coli',
    name: 'Pałeczka okrężnicy',
    nameLatin: 'Escherichia coli',
    type: 'bacteria',
    description: 'Gram-ujemna bakteria, część normalnej flory jelitowej, ale patogenne szczepy powodują infekcje.',
    diseases: ['uti', 'travelers_diarrhea', 'sepsis', 'meningitis_neonatal'],
    weaknesses: [
      'Fluorochinolony',
      'Aminoglikozydy',
      'Cefalosporyny III generacji',
      'Środowisko kwaśne'
    ],
    resistances: ['ESBL - oporność na cefalosporyny', 'Narastająca oporność na fluorochinolony'],
    naturalEnemies: [
      'Żurawina (proantocyjanidyny) - zapobiega adhezji',
      'D-mannoza - blokuje adhezję',
      'Berberyna',
      'Oregano (karwakrol)',
      'Czosnek (allicyna)',
      'Imbir'
    ],
    syntheticEnemies: ['Nitrofurantoina', 'Fosfomycyna', 'Ciprofloksacyna', 'Trimetoprim/sulfametoksazol'],
    optimalConditions: {
      temperature: '37°C',
      pH: '6.0-7.0',
      oxygen: 'facultative'
    }
  },

  'candida_albicans': {
    id: 'candida_albicans',
    name: 'Candida albicans',
    nameLatin: 'Candida albicans',
    type: 'fungus',
    description: 'Drożdżak oportunistyczny, część normalnej flory. Przyczyna kandydozy przy osłabionej odporności.',
    diseases: ['oral_thrush', 'vaginal_candidiasis', 'systemic_candidiasis'],
    weaknesses: [
      'Azole (flukonazol, itrakonazol)',
      'Amfoterycyna B',
      'Echinokandyny',
      'Środowisko kwaśne',
      'Konkurencja z Lactobacillus'
    ],
    resistances: ['Narastająca oporność na flukonazol', 'Biofilm - ochrona przed lekami'],
    naturalEnemies: [
      'Kwas kaprylowy (olej kokosowy)',
      'Oregano (karwakrol)',
      'Czosnek (allicyna, ajoene)',
      'Olejek z drzewa herbacianego',
      'Propolis',
      'Berberyna',
      'Kwas undecylenowy',
      'Probiotyki (Lactobacillus)',
      'Pau d\'Arco (lapacho)',
      'Olejek goździkowy (eugenol)'
    ],
    syntheticEnemies: ['Flukonazol', 'Itrakonazol', 'Nystatyna', 'Amfoterycyna B', 'Kaspofungina'],
    optimalConditions: {
      temperature: '25-37°C',
      pH: '4.0-7.0',
      oxygen: 'facultative'
    }
  },

  'borrelia_burgdorferi': {
    id: 'borrelia_burgdorferi',
    name: 'Krętek boreliozy',
    nameLatin: 'Borrelia burgdorferi',
    type: 'bacteria',
    description: 'Krętek przenoszony przez kleszcze, wywołuje boreliozę (chorobę z Lyme).',
    diseases: ['lyme_disease'],
    weaknesses: [
      'Doksycyklina',
      'Amoksycylina',
      'Ceftriakson',
      'Niektóre związki roślinne'
    ],
    resistances: ['Może tworzyć formy przetrwałe (persystory)', 'Biofilm'],
    naturalEnemies: [
      'Artemizyna (bylica roczna)',
      'Samento (Uncaria tomentosa)',
      'Banderol (Otoba)',
      'Berberyna',
      'Japońska rdestowiec (resweratrol)',
      'Andrographis',
      'Stevia (badania in vitro)',
      'Olejek oregano',
      'Czosnek'
    ],
    syntheticEnemies: ['Doksycyklina', 'Amoksycylina', 'Ceftriakson', 'Azytromycyna'],
    optimalConditions: {
      temperature: '33-35°C',
      oxygen: 'anaerobic'
    }
  },

  'streptococcus_mutans': {
    id: 'streptococcus_mutans',
    name: 'Paciorkowiec próchnicotwórczy',
    nameLatin: 'Streptococcus mutans',
    type: 'bacteria',
    description: 'Główna bakteria odpowiedzialna za próchnicę zębów. Metabolizuje cukry do kwasów.',
    diseases: ['dental_caries'],
    weaknesses: [
      'Fluorki',
      'Ksylitol',
      'Środowisko zasadowe',
      'Chlorheksydyna'
    ],
    resistances: ['Środowisko kwaśne (sam je wytwarza)'],
    naturalEnemies: [
      'Ksylitol - hamuje metabolizm',
      'Zielona herbata (EGCG)',
      'Propolis',
      'Olejek z drzewa herbacianego',
      'Ekstrakt z żurawiny',
      'Lukrecja',
      'Miswak (Salvadora persica)',
      'Olejek goździkowy'
    ],
    syntheticEnemies: ['Fluorki', 'Chlorheksydyna'],
    optimalConditions: {
      pH: '5.0-7.0',
      oxygen: 'facultative'
    }
  },

  'mycobacterium_tuberculosis': {
    id: 'mycobacterium_tuberculosis',
    name: 'Prątek gruźlicy',
    nameLatin: 'Mycobacterium tuberculosis',
    type: 'bacteria',
    description: 'Prątek wywołujący gruźlicę. Waxy cell wall - trudny do leczenia.',
    diseases: ['tuberculosis'],
    weaknesses: [
      'Izoniazyd',
      'Ryfampicyna',
      'Pyrazynamid',
      'Etambutol',
      'Długotrwała terapia skojarzona'
    ],
    resistances: ['MDR-TB - oporność wielolekowa', 'XDR-TB - rozszerzona oporność'],
    naturalEnemies: [
      'Allicyna (czosnek)',
      'Kurkumina',
      'Berberyna',
      'Andrographis',
      'Olejek eukaliptusowy',
      'Witamina D3 (wspomaga odporność)'
    ],
    syntheticEnemies: ['Izoniazyd', 'Ryfampicyna', 'Pyrazynamid', 'Etambutol', 'Streptomycyna'],
    optimalConditions: {
      temperature: '37°C',
      oxygen: 'aerobic'
    }
  },

  // ===== WIRUSY =====
  'hpv': {
    id: 'hpv',
    name: 'Wirus brodawczaka ludzkiego',
    nameLatin: 'Human Papillomavirus',
    type: 'virus',
    description: 'Grupa wirusów DNA. Typy wysokiego ryzyka (16, 18) związane z rakiem szyjki macicy.',
    diseases: ['genital_warts', 'cervical_cancer', 'common_warts'],
    weaknesses: [
      'Układ odpornościowy (większość infekcji samoograniczająca)',
      'Krioterapia',
      'Imikwimod (stymuluje odporność)',
      'Szczepionka profilaktyczna'
    ],
    resistances: ['Brak specyficznego leku przeciwwirusowego'],
    naturalEnemies: [
      'AHCC (grzyby shiitake) - badania kliniczne',
      'Zielona herbata (EGCG) - miejscowo',
      'Kurkumina',
      'Indol-3-karbinol (warzywa krzyżowe)',
      'Cynk',
      'Beta-glukany',
      'Ekstrakt z zielonej herbaty (Veregen - zatwierdzony FDA)'
    ],
    syntheticEnemies: ['Imikwimod', 'Podofilotoksyna', 'Kwas trójchlorooctowy'],
    optimalConditions: {}
  },

  'herpes_simplex': {
    id: 'herpes_simplex',
    name: 'Wirus opryszczki',
    nameLatin: 'Herpes Simplex Virus',
    type: 'virus',
    description: 'HSV-1 (opryszczka wargowa) i HSV-2 (opryszczka narządów płciowych). Pozostaje w organizmie latentnie.',
    diseases: ['oral_herpes', 'genital_herpes', 'herpes_encephalitis'],
    weaknesses: [
      'Acyklowir (i analogi)',
      'Silna odporność - rzadsze nawroty'
    ],
    resistances: ['Latencja w zwojach nerwowych - nie można wyeliminować'],
    naturalEnemies: [
      'Lizyna - aminokwas hamujący replikację',
      'Melisa (Melissa officinalis)',
      'Propolis',
      'Aloes',
      'Ekstrakt z lukrecji',
      'Cynk (miejscowo)',
      'Olejek z drzewa herbacianego',
      'Resweratrol'
    ],
    syntheticEnemies: ['Acyklowir', 'Walacyklowir', 'Famcyklowir'],
    optimalConditions: {}
  },

  'influenza': {
    id: 'influenza',
    name: 'Wirus grypy',
    nameLatin: 'Influenza virus',
    type: 'virus',
    description: 'Wirusy grypy typu A, B, C. Częste mutacje wymagają corocznych szczepień.',
    diseases: ['influenza'],
    weaknesses: [
      'Inhibitory neuraminidazy (oseltamiwir)',
      'Szczepionka',
      'Silna odporność'
    ],
    resistances: ['Szybkie mutacje', 'Niektóre szczepy oporne na oseltamiwir'],
    naturalEnemies: [
      'Czarny bez (Sambucus nigra) - hamuje neuraminidazę',
      'Andrographis',
      'Echinacea',
      'Czosnek',
      'Imbir',
      'Witamina C (wysokie dawki)',
      'Witamina D3',
      'Cynk',
      'Zielona herbata (EGCG)',
      'Astragalus'
    ],
    syntheticEnemies: ['Oseltamiwir (Tamiflu)', 'Zanamiwir', 'Baloksawir'],
    optimalConditions: {}
  }
};

// =====================
// BAZA CHORÓB
// =====================

export const DISEASES: Record<string, Disease> = {
  // ===== CHOROBY BAKTERYJNE - WYLECZALNE =====
  'peptic_ulcer': {
    id: 'peptic_ulcer',
    name: 'Choroba wrzodowa żołądka',
    nameEN: 'Peptic Ulcer Disease',
    icd10: 'K25-K27',
    category: 'digestive',
    pathogens: ['helicobacter_pylori'],
    description: 'Wrzody żołądka i dwunastnicy, głównie wywołane przez H. pylori lub NLPZ.',
    symptoms: ['Ból brzucha', 'Pieczenie', 'Nudności', 'Wymioty', 'Krwawienie (ciężkie przypadki)'],
    
    curability: 'curable',
    curabilityDetails: 'WYLECZALNA w 90%+ przypadków. Eradykacja H. pylori antybiotykami + IPP prowadzi do trwałego wyleczenia.',
    
    definitiveСures: [
      {
        name: 'Terapia potrójna/poczwórna',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Antybiotyki (klarytromycyna + amoksycylina) + IPP eliminują H. pylori',
        evidence: 'Złoty standard - skuteczność 80-90%'
      },
      {
        name: 'Terapia z bizmutem',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Bizmut + metronidazol + tetracyklina + IPP',
        evidence: 'Skuteczna przy oporności na klarytromycynę'
      }
    ],
    
    symptomManagement: [
      {
        name: 'Inhibitory pompy protonowej (IPP)',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Hamują wydzielanie kwasu żołądkowego',
        evidence: 'Przyspieszają gojenie, ale bez eradykacji H. pylori nawroty'
      }
    ],
    
    naturalRemedies: [
      {
        name: 'Sulforafan',
        source: 'Brokuły, kiełki brokułów',
        mechanism: 'Działa bakteriobójczo na H. pylori, nawet szczepy oporne',
        effectiveness: 'moderate',
        dosage: '70-100mg dziennie lub 100g kiełków brokułów',
        evidence: 'Badania kliniczne potwierdzają redukcję H. pylori',
        studies: ['PMID: 19246619', 'PMID: 15240627']
      },
      {
        name: 'Miód Manuka',
        source: 'Miód z drzewa Manuka',
        mechanism: 'Działanie przeciwbakteryjne (metyloglioksal)',
        effectiveness: 'moderate',
        dosage: '1-2 łyżeczki przed posiłkiem',
        evidence: 'Badania in vitro i małe badania kliniczne',
        studies: ['PMID: 8586680']
      },
      {
        name: 'Olej z czarnuszki',
        source: 'Nigella sativa',
        mechanism: 'Tymochinon działa anty-H. pylori',
        effectiveness: 'moderate',
        dosage: '2g nasion lub 1-2ml oleju dziennie',
        evidence: 'Badania kliniczne - 67% eradykacja w kombinacji',
        studies: ['PMID: 20623611']
      },
      {
        name: 'Żurawina',
        source: 'Vaccinium macrocarpon',
        mechanism: 'Proantocyjanidyny zapobiegają adhezji H. pylori',
        effectiveness: 'moderate',
        dosage: '500ml soku lub ekstrakt',
        evidence: 'Badania kliniczne - jako dodatek do terapii',
        studies: ['PMID: 15673079']
      },
      {
        compoundId: 'allicyna',
        name: 'Allicyna (czosnek)',
        source: 'Świeży czosnek',
        mechanism: 'Działanie bakteriostatyczne/bakteriobójcze',
        effectiveness: 'low',
        dosage: '4-5 ząbków świeżego czosnku dziennie',
        evidence: 'In vitro skuteczne, kliniczne wyniki mieszane',
        studies: ['PMID: 8546111']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Klarytromycyna',
        activeSubstance: 'Clarithromycin',
        class: 'Makrolidy',
        mechanism: 'Hamuje syntezę białek bakteryjnych (50S)',
        effectiveness: 'high',
        sideEffects: ['Metaliczny smak', 'Biegunka', 'Nudności']
      },
      {
        name: 'Amoksycylina',
        activeSubstance: 'Amoxicillin',
        class: 'Penicyliny',
        mechanism: 'Hamuje syntezę ściany komórkowej',
        effectiveness: 'high',
        sideEffects: ['Biegunka', 'Wysypka', 'Alergia']
      },
      {
        name: 'Omeprazol',
        activeSubstance: 'Omeprazole',
        class: 'IPP',
        mechanism: 'Hamuje pompę protonową - zmniejsza kwasowość',
        effectiveness: 'high',
        sideEffects: ['Ból głowy', 'Niedobór Mg przy długim stosowaniu']
      }
    ],
    
    prevention: [
      'Unikanie NLPZ (aspiryna, ibuprofen) bez osłony',
      'Dobra higiena (H. pylori przenosi się drogą pokarmową)',
      'Probiotyki',
      'Dieta bogata w warzywa krzyżowe'
    ]
  },

  'uti': {
    id: 'uti',
    name: 'Zakażenie układu moczowego',
    nameEN: 'Urinary Tract Infection',
    icd10: 'N39.0',
    category: 'infectious_bacterial',
    pathogens: ['escherichia_coli'],
    description: 'Infekcja dróg moczowych, najczęściej wywołana przez E. coli. Częstsza u kobiet.',
    symptoms: ['Pieczenie przy oddawaniu moczu', 'Częstomocz', 'Parcie na mocz', 'Mętny mocz', 'Ból w podbrzuszu'],
    
    curability: 'curable',
    curabilityDetails: 'WYLECZALNE antybiotykami w 90%+ przypadków. Nawroty możliwe ale każdy epizod można wyleczyć.',
    
    definitiveСures: [
      {
        name: 'Antybiotykoterapia celowana',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Eliminacja bakterii (nitrofurantoina, fosfomycyna, TMP-SMX)',
        evidence: '3-7 dni terapii zazwyczaj wystarczy'
      }
    ],
    
    symptomManagement: [],
    
    naturalRemedies: [
      {
        name: 'D-mannoza',
        source: 'Suplement (naturalnie w żurawinie)',
        mechanism: 'Blokuje adhezję E. coli do nabłonka - bakterie wydalane z moczem',
        effectiveness: 'high',
        dosage: '2g co 2-3h przy infekcji, 2g dziennie profilaktycznie',
        evidence: 'Badania kliniczne - porównywalna skuteczność do antybiotyków w profilaktyce',
        studies: ['PMID: 24334585', 'PMID: 27424995']
      },
      {
        name: 'Żurawina',
        source: 'Vaccinium macrocarpon',
        mechanism: 'Proantocyjanidyny typu A zapobiegają adhezji bakterii',
        effectiveness: 'moderate',
        dosage: '36mg PAC dziennie (standaryzowany ekstrakt)',
        evidence: 'Skuteczna w profilaktyce nawrotów, mniej w leczeniu',
        studies: ['PMID: 23440782']
      },
      {
        compoundId: 'berberyna',
        name: 'Berberyna',
        source: 'Berberys, Goldenseal, Koptis',
        mechanism: 'Działanie bakteriobójcze + przeciwzapalne',
        effectiveness: 'moderate',
        dosage: '500mg 2-3x dziennie',
        evidence: 'Tradycyjne zastosowanie + badania in vitro',
        studies: ['PMID: 19818825']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Nitrofurantoina',
        activeSubstance: 'Nitrofurantoin',
        class: 'Nitrofurany',
        mechanism: 'Uszkadza DNA bakteryjne',
        effectiveness: 'high',
        sideEffects: ['Nudności', 'Ból głowy']
      },
      {
        name: 'Fosfomycyna',
        activeSubstance: 'Fosfomycin',
        class: 'Inne antybiotyki',
        mechanism: 'Hamuje syntezę ściany komórkowej',
        effectiveness: 'high',
        sideEffects: ['Biegunka', 'Nudności']
      }
    ],
    
    prevention: [
      'Picie dużych ilości wody',
      'Oddawanie moczu po stosunku',
      'D-mannoza profilaktycznie',
      'Żurawina',
      'Probiotyki dopochwowe (Lactobacillus)'
    ]
  },

  'lyme_disease': {
    id: 'lyme_disease',
    name: 'Borelioza (choroba z Lyme)',
    nameEN: 'Lyme Disease',
    icd10: 'A69.2',
    category: 'infectious_bacterial',
    pathogens: ['borrelia_burgdorferi'],
    description: 'Choroba przenoszona przez kleszcze. Wczesne leczenie kluczowe dla pełnego wyleczenia.',
    symptoms: ['Rumień wędrujący', 'Objawy grypopodobne', 'Bóle stawów', 'Zaburzenia neurologiczne'],
    
    curability: 'curable',
    curabilityDetails: 'WYLECZALNA we wczesnym stadium (>90%). Późna borelioza trudniejsza - możliwe PTLDS (syndrom poboreliozowy).',
    
    definitiveСures: [
      {
        name: 'Doksycyklina (wczesne stadium)',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Eliminuje B. burgdorferi',
        evidence: '14-21 dni = 90%+ skuteczności we wczesnym stadium'
      },
      {
        name: 'Ceftriakson IV (późne stadium)',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Penetracja do OUN przy neuroborelioozie',
        evidence: '14-28 dni terapii dożylnej'
      }
    ],
    
    symptomManagement: [],
    
    naturalRemedies: [
      {
        name: 'Artemizyna',
        source: 'Artemisia annua (bylica roczna)',
        mechanism: 'Działa na formy przetrwałe Borrelii - peroksydowy stres oksydacyjny',
        effectiveness: 'moderate',
        dosage: 'Protokół pulsacyjny - skonsultować ze specjalistą',
        evidence: 'Badania in vitro obiecujące, niewiele badań klinicznych',
        studies: ['PMID: 29495521']
      },
      {
        name: 'Japońska rdestowiec (Resweratrol)',
        source: 'Polygonum cuspidatum',
        mechanism: 'Działa na różne formy morfologiczne Borrelii',
        effectiveness: 'moderate',
        dosage: '200-600mg resweratrolu dziennie',
        evidence: 'Część protokołu Buhnera, badania in vitro',
        studies: ['PMID: 28944149']
      },
      {
        name: 'Samento (Uncaria tomentosa)',
        source: 'Czarci pazur bez alkaloidów',
        mechanism: 'Immunomodulacja + działanie przeciwboreliozowe',
        effectiveness: 'moderate',
        dosage: 'Wg protokołu Cowdena',
        evidence: 'Badania kliniczne pilotażowe',
        studies: ['PMID: 18844246']
      },
      {
        compoundId: 'berberyna',
        name: 'Berberyna',
        source: 'Berberys, Goldenseal',
        mechanism: 'Działanie na persystory i biofilm',
        effectiveness: 'low',
        dosage: '500mg 3x dziennie',
        evidence: 'Badania in vitro',
        studies: ['PMID: 28944149']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Doksycyklina',
        activeSubstance: 'Doxycycline',
        class: 'Tetracykliny',
        mechanism: 'Hamuje syntezę białek (30S)',
        effectiveness: 'high',
        sideEffects: ['Nadwrażliwość na słońce', 'Nudności', 'Kandydoza']
      },
      {
        name: 'Amoksycylina',
        activeSubstance: 'Amoxicillin',
        class: 'Penicyliny',
        mechanism: 'Hamuje syntezę ściany komórkowej',
        effectiveness: 'high',
        sideEffects: ['Biegunka', 'Wysypka']
      }
    ],
    
    prevention: [
      'Ochrona przed kleszczami (repelenty, długie odzież)',
      'Sprawdzanie ciała po przebywaniu w lesie',
      'Szybkie usunięcie kleszcza (< 24-36h)',
      'Profilaktyka doksycykliną po ugryzieniu (kontrowersyjna)'
    ]
  },

  // ===== CHOROBY GRZYBICZE =====
  'vaginal_candidiasis': {
    id: 'vaginal_candidiasis',
    name: 'Grzybica pochwy',
    nameEN: 'Vaginal Candidiasis',
    icd10: 'B37.3',
    category: 'infectious_fungal',
    pathogens: ['candida_albicans'],
    description: 'Zakażenie pochwy drożdżakami Candida. Częste, nawracające u niektórych kobiet.',
    symptoms: ['Świąd', 'Białe, serowate upławy', 'Pieczenie', 'Ból przy stosunku'],
    
    curability: 'curable',
    curabilityDetails: 'WYLECZALNA - pojedynczy epizod łatwo wyleczyć. Nawracająca kandydoza wymaga dłuższej terapii.',
    
    definitiveСures: [
      {
        name: 'Flukonazol jednorazowo',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Hamuje syntezę ergosterolu ściany komórkowej grzyba',
        evidence: '150mg jednorazowo - 90%+ skuteczności'
      }
    ],
    
    symptomManagement: [],
    
    naturalRemedies: [
      {
        name: 'Kwas borowy',
        source: 'Suplement (czopki dopochwowe)',
        mechanism: 'Działa przeciwgrzybiczo, przywraca pH pochwy',
        effectiveness: 'high',
        dosage: '600mg czopek dopochwowy na noc, 7-14 dni',
        evidence: 'Skuteczny szczególnie przy oporności na azole',
        studies: ['PMID: 21774671']
      },
      {
        name: 'Kwas kaprylowy',
        source: 'Olej kokosowy',
        mechanism: 'Uszkadza błonę komórkową Candidy',
        effectiveness: 'moderate',
        dosage: 'Olej kokosowy miejscowo lub doustnie 1-3 łyżki',
        evidence: 'Badania in vitro + tradycyjne zastosowanie',
        studies: ['PMID: 17651080']
      },
      {
        name: 'Olejek z drzewa herbacianego',
        source: 'Melaleuca alternifolia',
        mechanism: 'Działa przeciwgrzybiczo (terpineny)',
        effectiveness: 'moderate',
        dosage: 'Rozcieńczony do płukania lub czopki',
        evidence: 'Skuteczny in vitro i w małych badaniach klinicznych',
        studies: ['PMID: 16418522']
      },
      {
        name: 'Probiotyki Lactobacillus',
        source: 'Suplementy probiotyczne',
        mechanism: 'Konkurencja z Candida, produkcja kwasu mlekowego',
        effectiveness: 'moderate',
        dosage: 'L. rhamnosus GR-1, L. reuteri RC-14',
        evidence: 'Skuteczne w profilaktyce nawrotów',
        studies: ['PMID: 16697231']
      },
      {
        compoundId: 'allicyna',
        name: 'Czosnek',
        source: 'Allium sativum',
        mechanism: 'Allicyna działa przeciwgrzybiczo',
        effectiveness: 'low',
        dosage: 'Doustnie (NIE dopochwowo!)',
        evidence: 'In vitro skuteczny, brak badań klinicznych dopochwowych',
        studies: ['PMID: 8725641']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Flukonazol',
        activeSubstance: 'Fluconazole',
        class: 'Azole',
        mechanism: 'Hamuje syntezę ergosterolu',
        effectiveness: 'high',
        sideEffects: ['Ból głowy', 'Nudności', 'Ból brzucha']
      },
      {
        name: 'Klotrimazol',
        activeSubstance: 'Clotrimazole',
        class: 'Azole miejscowe',
        mechanism: 'Hamuje syntezę ergosterolu',
        effectiveness: 'high',
        sideEffects: ['Miejscowe podrażnienie']
      }
    ],
    
    prevention: [
      'Unikanie antybiotyków gdy niepotrzebne',
      'Probiotyki po antybiotykoterapii',
      'Bielizna bawełniana',
      'Unikanie płukania pochwy',
      'Ograniczenie cukru w diecie'
    ]
  },

  // ===== CHOROBY WIRUSOWE =====
  'oral_herpes': {
    id: 'oral_herpes',
    name: 'Opryszczka wargowa',
    nameEN: 'Oral Herpes (Cold Sores)',
    icd10: 'B00.1',
    category: 'infectious_viral',
    pathogens: ['herpes_simplex'],
    description: 'Nawracająca infekcja HSV-1. Wirus pozostaje w zwojach nerwowych latentnie.',
    symptoms: ['Mrowienie/pieczenie przed wysypką', 'Pęcherzyki na wardze', 'Strupy'],
    
    curability: 'manageable',
    curabilityDetails: 'NIEWYLECZALNA - wirus pozostaje w organizmie dożywotnio. Można kontrolować nawroty i skracać epizody.',
    
    definitiveСures: [],
    
    symptomManagement: [
      {
        name: 'Acyklowir/Walacyklowir',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Hamuje replikację wirusa',
        evidence: 'Skraca czas trwania i nasilenie epizodów'
      },
      {
        name: 'Terapia supresyjna',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Codzienne niskie dawki redukują częstość nawrotów',
        evidence: 'Zmniejsza nawroty o 70-80%'
      }
    ],
    
    naturalRemedies: [
      {
        name: 'L-lizyna',
        source: 'Suplement aminokwasowy',
        mechanism: 'Konkuruje z argininą potrzebną do replikacji HSV',
        effectiveness: 'moderate',
        dosage: '1-3g dziennie, więcej przy nawrocie',
        evidence: 'Mieszane wyniki badań, ale wielu pacjentów zgłasza korzyści',
        studies: ['PMID: 3115841', 'PMID: 6435961']
      },
      {
        name: 'Melisa (Melissa officinalis)',
        source: 'Ekstrakt lub krem z melisy',
        mechanism: 'Blokuje wnikanie HSV do komórek',
        effectiveness: 'moderate',
        dosage: 'Krem miejscowo 4x dziennie',
        evidence: 'Badania kliniczne potwierdzają skuteczność',
        studies: ['PMID: 18693101', 'PMID: 24680128']
      },
      {
        name: 'Propolis',
        source: 'Produkt pszczeli',
        mechanism: 'Działanie przeciwwirusowe + przyspieszanie gojenia',
        effectiveness: 'moderate',
        dosage: 'Maść 3% propolis miejscowo',
        evidence: 'Skuteczniejszy od acyklowiru w niektórych badaniach',
        studies: ['PMID: 10796569']
      },
      {
        name: 'Cynk',
        source: 'Suplement lub maść',
        mechanism: 'Hamuje replikację HSV',
        effectiveness: 'low',
        dosage: 'Siarczan cynku 0.025-0.25% miejscowo',
        evidence: 'Niektóre badania pokazują skrócenie gojenia',
        studies: ['PMID: 11207783']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Acyklowir',
        activeSubstance: 'Aciclovir',
        class: 'Analogi nukleozydów',
        mechanism: 'Hamuje polimerazę DNA wirusa',
        effectiveness: 'high',
        sideEffects: ['Ból głowy', 'Nudności (rzadko)']
      },
      {
        name: 'Walacyklowir',
        activeSubstance: 'Valaciclovir',
        class: 'Prolek acyklowiru',
        mechanism: 'Lepsza biodostępność niż acyklowir',
        effectiveness: 'high',
        sideEffects: ['Ból głowy', 'Nudności']
      }
    ],
    
    prevention: [
      'Unikanie stresu',
      'Ochrona przed słońcem',
      'L-lizyna profilaktycznie',
      'Dobry sen i odporność'
    ]
  },

  'dental_caries': {
    id: 'dental_caries',
    name: 'Próchnica zębów',
    nameEN: 'Dental Caries',
    icd10: 'K02',
    category: 'infectious_bacterial',
    pathogens: ['streptococcus_mutans'],
    description: 'Demineralizacja szkliwa przez kwasy produkowane przez bakterie z cukrów.',
    symptoms: ['Białe/brązowe plamy na zębach', 'Wrażliwość', 'Ból', 'Ubytki'],
    
    curability: 'manageable',
    curabilityDetails: 'Wczesna próchnica (białe plamy) ODWRACALNA przez remineralizację. Ubytki wymagają leczenia stomatologicznego.',
    
    definitiveСures: [
      {
        name: 'Leczenie stomatologiczne (wypełnienie)',
        type: 'procedure',
        effectiveness: 'proven',
        mechanism: 'Usunięcie próchnicy i odbudowa zęba',
        evidence: 'Jedyne skuteczne leczenie ubytków'
      }
    ],
    
    symptomManagement: [],
    
    naturalRemedies: [
      {
        name: 'Ksylitol',
        source: 'Brzoza, kukurydza',
        mechanism: 'S. mutans nie może go metabolizować, "głodzi" bakterie',
        effectiveness: 'high',
        dosage: '6-10g dziennie w gumie do żucia/cukierkach',
        evidence: 'Liczne badania - redukcja próchnicy o 30-85%',
        studies: ['PMID: 9522749', 'PMID: 17921408']
      },
      {
        name: 'Hydroksyapatyt',
        source: 'Pasta do zębów z nHAp',
        mechanism: 'Remineralizacja szkliwa (budulec zębów)',
        effectiveness: 'high',
        dosage: 'Pasta z 10% nHAp',
        evidence: 'Porównywalna skuteczność do fluoru w remineralizacji',
        studies: ['PMID: 31611288', 'PMID: 31649720']
      },
      {
        name: 'Zielona herbata',
        source: 'Camellia sinensis',
        mechanism: 'EGCG hamuje S. mutans i produkcję kwasów',
        effectiveness: 'moderate',
        dosage: 'Płukanie lub picie 3-4 filiżanki dziennie',
        evidence: 'Badania pokazują redukcję S. mutans',
        studies: ['PMID: 23794295']
      },
      {
        name: 'Olej kokosowy (oil pulling)',
        source: 'Cocos nucifera',
        mechanism: 'Kwas laurynowy - działanie przeciwbakteryjne',
        effectiveness: 'low',
        dosage: 'Płukanie 15-20 min rano',
        evidence: 'Małe badania pokazują redukcję S. mutans',
        studies: ['PMID: 25838632']
      },
      {
        name: 'Propolis',
        source: 'Produkt pszczeli',
        mechanism: 'Hamuje glukozylotransferazę S. mutans',
        effectiveness: 'moderate',
        dosage: 'Płyn do płukania z propolisem',
        evidence: 'Badania pokazują redukcję tworzenia płytki',
        studies: ['PMID: 26132128']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Fluorki',
        activeSubstance: 'Fluorek sodu/cyny',
        class: 'Środki remineralizujące',
        mechanism: 'Wzmacniają szkliwo, hamują bakterie',
        effectiveness: 'high',
        sideEffects: ['Fluoroza przy nadmiarze']
      },
      {
        name: 'Chlorheksydyna',
        activeSubstance: 'Chlorhexidine',
        class: 'Antyseptyki',
        mechanism: 'Zabija bakterie w jamie ustnej',
        effectiveness: 'high',
        sideEffects: ['Przebarwienia zębów', 'Zmiana smaku']
      }
    ],
    
    prevention: [
      'Ograniczenie cukru',
      'Szczotkowanie 2x dziennie',
      'Nitkowanie',
      'Ksylitol po posiłkach',
      'Fluorki w paście',
      'Regularne wizyty u dentysty'
    ]
  },

  'influenza': {
    id: 'influenza',
    name: 'Grypa',
    nameEN: 'Influenza',
    icd10: 'J09-J11',
    category: 'infectious_viral',
    pathogens: ['influenza'],
    description: 'Ostra infekcja wirusowa dróg oddechowych. Sezonowe epidemie.',
    symptoms: ['Gorączka > 38°C', 'Bóle mięśni', 'Ból głowy', 'Kaszel', 'Osłabienie', 'Ból gardła'],
    
    curability: 'curable',
    curabilityDetails: 'SAMOOGRANICZAJĄCA się w 1-2 tygodnie u większości. Leki przeciwwirusowe skracają czas trwania.',
    
    definitiveСures: [
      {
        name: 'Wyzdrowianie samoistne',
        type: 'natural',
        effectiveness: 'proven',
        mechanism: 'Układ odpornościowy eliminuje wirusa',
        evidence: 'Większość zdrowych osób wyzdrowieje bez leczenia'
      },
      {
        name: 'Oseltamiwir (Tamiflu)',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Hamuje neuraminidazę - rozprzestrzenianie się wirusa',
        evidence: 'Skraca czas choroby o 1-2 dni jeśli w ciągu 48h'
      }
    ],
    
    symptomManagement: [
      {
        name: 'Leki przeciwgorączkowe',
        type: 'synthetic',
        effectiveness: 'proven',
        mechanism: 'Paracetamol, ibuprofen',
        evidence: 'Łagodzą objawy'
      }
    ],
    
    naturalRemedies: [
      {
        name: 'Czarny bez (Sambucus nigra)',
        source: 'Owoce i kwiaty bzu czarnego',
        mechanism: 'Hamuje neuraminidazę wirusa grypy (jak Tamiflu!)',
        effectiveness: 'high',
        dosage: 'Syrop: 15ml 4x dziennie, ekstrakt 175mg dziennie',
        evidence: 'Badania kliniczne - skraca czas o 3-4 dni',
        studies: ['PMID: 15080016', 'PMID: 27023596', 'PMID: 31560964']
      },
      {
        name: 'Witamina C (wysokie dawki)',
        source: 'Suplement',
        mechanism: 'Wspomaga funkcję immunologiczną',
        effectiveness: 'moderate',
        dosage: '1-3g dziennie przy infekcji',
        evidence: 'Skraca czas i nasilenie objawów',
        studies: ['PMID: 23440782']
      },
      {
        name: 'Cynk',
        source: 'Tabletki do ssania',
        mechanism: 'Hamuje replikację wirusa, wspomaga odporność',
        effectiveness: 'moderate',
        dosage: 'Pastylki 13-23mg co 2h (max 7 dni)',
        evidence: 'Skraca przeziębienie/grypę o 1-2 dni',
        studies: ['PMID: 28515951']
      },
      {
        name: 'Echinacea',
        source: 'Echinacea purpurea',
        mechanism: 'Immunostymulacja',
        effectiveness: 'moderate',
        dosage: 'Świeży sok lub ekstrakt standaryzowany',
        evidence: 'Może skracać czas trwania objawów',
        studies: ['PMID: 24868871']
      },
      {
        name: 'Andrographis',
        source: 'Andrographis paniculata',
        mechanism: 'Andrografolidy - przeciwwirusowe i immunomodulujące',
        effectiveness: 'moderate',
        dosage: 'Ekstrakt standaryzowany 400mg dziennie',
        evidence: 'Skuteczna w zmniejszaniu objawów grypy',
        studies: ['PMID: 28288514']
      },
      {
        compoundId: 'allicyna',
        name: 'Czosnek',
        source: 'Allium sativum',
        mechanism: 'Allicyna - działanie przeciwwirusowe i immunostymulujące',
        effectiveness: 'low',
        dosage: '2-3 ząbki świeżego czosnku dziennie',
        evidence: 'Może zmniejszać częstość przeziębień',
        studies: ['PMID: 11697022']
      }
    ],
    
    syntheticDrugs: [
      {
        name: 'Oseltamiwir (Tamiflu)',
        activeSubstance: 'Oseltamivir',
        class: 'Inhibitory neuraminidazy',
        mechanism: 'Hamuje uwalnianie nowych wirionów',
        effectiveness: 'moderate',
        sideEffects: ['Nudności', 'Wymioty', 'Ból głowy']
      }
    ],
    
    prevention: [
      'Coroczne szczepienie',
      'Mycie rąk',
      'Unikanie chorych',
      'Witamina D (niedobór zwiększa ryzyko)',
      'Czarny bez profilaktycznie w sezonie'
    ]
  }
};

// =====================
// FUNKCJE POMOCNICZE
// =====================

export const getDiseasesByCategory = (category: DiseaseCategory): Disease[] => {
  return Object.values(DISEASES).filter(d => d.category === category);
};

export const getCurableDiseases = (): Disease[] => {
  return Object.values(DISEASES).filter(d => d.curability === 'curable');
};

export const searchDiseases = (query: string): Disease[] => {
  const q = query.toLowerCase();
  return Object.values(DISEASES).filter(d =>
    d.name.toLowerCase().includes(q) ||
    d.nameEN.toLowerCase().includes(q) ||
    d.symptoms.some(s => s.toLowerCase().includes(q)) ||
    d.description.toLowerCase().includes(q)
  );
};

export const getPathogensForDisease = (diseaseId: string): Pathogen[] => {
  const disease = DISEASES[diseaseId];
  if (!disease) return [];
  return disease.pathogens.map(id => PATHOGENS[id]).filter(Boolean);
};

export const getNaturalRemediesForPathogen = (pathogenId: string): string[] => {
  const pathogen = PATHOGENS[pathogenId];
  return pathogen?.naturalEnemies || [];
};

export const getDiseasesForPathogen = (pathogenId: string): Disease[] => {
  return Object.values(DISEASES).filter(d => d.pathogens.includes(pathogenId));
};

// Kategorie chorób po polsku
export const DISEASE_CATEGORIES: Record<DiseaseCategory, { name: string; icon: string; color: string }> = {
  'infectious_bacterial': { name: 'Bakteryjne', icon: 'fa-bacteria', color: 'red' },
  'infectious_viral': { name: 'Wirusowe', icon: 'fa-virus', color: 'purple' },
  'infectious_fungal': { name: 'Grzybicze', icon: 'fa-disease', color: 'yellow' },
  'infectious_parasitic': { name: 'Pasożytnicze', icon: 'fa-bug', color: 'green' },
  'autoimmune': { name: 'Autoimmunologiczne', icon: 'fa-shield-virus', color: 'blue' },
  'metabolic': { name: 'Metaboliczne', icon: 'fa-dna', color: 'orange' },
  'cardiovascular': { name: 'Sercowo-naczyniowe', icon: 'fa-heart-pulse', color: 'red' },
  'neurological': { name: 'Neurologiczne', icon: 'fa-brain', color: 'pink' },
  'cancer': { name: 'Nowotworowe', icon: 'fa-ribbon', color: 'violet' },
  'genetic': { name: 'Genetyczne', icon: 'fa-dna', color: 'cyan' },
  'digestive': { name: 'Układu pokarmowego', icon: 'fa-stomach', color: 'amber' },
  'respiratory': { name: 'Układu oddechowego', icon: 'fa-lungs', color: 'sky' },
  'skin': { name: 'Skórne', icon: 'fa-hand-dots', color: 'rose' },
  'mental': { name: 'Psychiczne', icon: 'fa-head-side-brain', color: 'indigo' }
};
