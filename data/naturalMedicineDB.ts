// ===== BAZA DANYCH MEDYCYNY NATURALNEJ =====
// Źródła: PubChem, WHO Monographs, European Pharmacopoeia

import { ActiveCompound, MedicinalPlant } from '../types';

// ===== ZWIĄZKI AKTYWNE (z SMILES do wizualizacji RDKit) =====
export const ACTIVE_COMPOUNDS: Record<string, ActiveCompound> = {
  // ===== ZWIĄZKI Z CZOSNKU =====
  'allicyna': {
    id: 'allicyna',
    name: 'Allicyna',
    nameEN: 'Allicin',
    formula: 'C₆H₁₀OS₂',
    smiles: 'CC=CCSS(=O)CC=C',
    molarMass: 162.27,
    effects: ['antybakteryjne', 'przeciwwirusowe', 'przeciwgrzybicze', 'kardioprotekcyjne'],
    description: 'Główny związek bioaktywny czosnku, powstaje z alliiny pod wpływem enzymu alliinazy. Silne właściwości antybiotyczne.',
    mechanism: 'Hamuje enzymy zawierające grupy tiolowe w bakteriach, blokuje syntezę lipidów i białek',
    sources: ['Czosnek (Allium sativum)'],
    concentration: '2.5-4.5 mg/g świeżego czosnku',
    toxicity: 'Niska, może powodować podrażnienie przewodu pokarmowego w dużych dawkach'
  },
  'ajoene': {
    id: 'ajoene',
    name: 'Ajoene',
    nameEN: 'Ajoene',
    formula: 'C₉H₁₄OS₃',
    smiles: 'CC=CSSCC=CCS(=O)C=C',
    molarMass: 234.40,
    effects: ['antybakteryjne', 'przeciwgrzybicze', 'kardioprotekcyjne'],
    description: 'Produkt kondensacji allicyny, silne działanie przeciwpłytkowe i przeciwzakrzepowe',
    mechanism: 'Hamuje agregację płytek krwi przez blokowanie receptorów fibrynogenu',
    sources: ['Czosnek (Allium sativum)'],
    toxicity: 'Niska'
  },
  'alliina': {
    id: 'alliina',
    name: 'Alliina',
    nameEN: 'Alliin',
    formula: 'C₆H₁₁NO₃S',
    smiles: 'C=CCS(=O)CC(N)C(=O)O',
    molarMass: 177.22,
    effects: ['antyoksydacyjne'],
    description: 'Prekursor allicyny, aminokwas siarkowy bez zapachu. Po uszkodzeniu tkanki rośliny przekształca się w allicynę.',
    mechanism: 'Substrat dla alliinazy',
    sources: ['Czosnek (Allium sativum)', 'Cebula (Allium cepa)'],
    concentration: '6-14 mg/g suchej masy'
  },

  // ===== ZWIĄZKI Z KURKUMY =====
  'kurkumina': {
    id: 'kurkumina',
    name: 'Kurkumina',
    nameEN: 'Curcumin',
    formula: 'C₂₁H₂₀O₆',
    smiles: 'COC1=CC(=CC(=C1O)OC)C=CC(=O)CC(=O)C=CC2=CC(=C(C=C2)O)OC',
    molarMass: 368.38,
    effects: ['przeciwzapalne', 'antyoksydacyjne', 'przeciwnowotworowe', 'hepatoprotekcyjne'],
    description: 'Główny kurkuminoid nadający kurkumie żółty kolor. Silne właściwości przeciwzapalne porównywalne z NLPZ.',
    mechanism: 'Hamuje NF-κB, COX-2, LOX, oraz cytokiny prozapalne (TNF-α, IL-1, IL-6)',
    sources: ['Kurkuma (Curcuma longa)'],
    concentration: '2-5% suchej masy kłącza',
    toxicity: 'Bardzo niska, GRAS (Generally Recognized As Safe)'
  },

  // ===== ZWIĄZKI Z IMBIRU =====
  'gingerol': {
    id: 'gingerol',
    name: '6-Gingerol',
    nameEN: '6-Gingerol',
    formula: 'C₁₇H₂₆O₄',
    smiles: 'CCCCCC(CC(=O)CCC1=CC(=C(C=C1)O)OC)O',
    molarMass: 294.39,
    effects: ['przeciwzapalne', 'przeciwbólowe', 'gastroprotekcyjne', 'antyoksydacyjne'],
    description: 'Główny fenol imbiru odpowiedzialny za ostry smak. Silne działanie przeciwwymiotne.',
    mechanism: 'Antagonista receptorów 5-HT3, hamuje COX-2 i LOX',
    sources: ['Imbir (Zingiber officinale)'],
    concentration: '0.5-3% suchej masy'
  },
  'shogaol': {
    id: 'shogaol',
    name: '6-Shogaol',
    nameEN: '6-Shogaol',
    formula: 'C₁₇H₂₄O₃',
    smiles: 'CCCCCC=CC(=O)CCC1=CC(=C(C=C1)O)OC',
    molarMass: 276.37,
    effects: ['przeciwzapalne', 'przeciwnowotworowe', 'antyoksydacyjne'],
    description: 'Powstaje z gingerolu podczas suszenia. Silniejsze działanie przeciwnowotworowe niż gingerol.',
    mechanism: 'Indukuje apoptozę komórek nowotworowych, hamuje NF-κB',
    sources: ['Suszony imbir']
  },

  // ===== ZWIĄZKI Z ECHINACEI =====
  'echinakozyd': {
    id: 'echinakozyd',
    name: 'Echinakozyd',
    nameEN: 'Echinacoside',
    formula: 'C₃₅H₄₆O₂₀',
    smiles: 'OCC1OC(OC2C(O)C(O)C(CO)OC2OC3=CC=C(C=CC(=O)OC4C(O)C(O)C(O)C(CO)O4)C=C3O)C(O)C(O)C1O',
    molarMass: 786.73,
    effects: ['immunostymulujące', 'przeciwwirusowe', 'antyoksydacyjne'],
    description: 'Glikozyd fenyloetanolowy z echinacei. Stymuluje układ odpornościowy.',
    mechanism: 'Aktywuje makrofagi i komórki NK, zwiększa produkcję interferonu',
    sources: ['Jeżówka purpurowa (Echinacea purpurea)', 'Jeżówka blada (Echinacea pallida)'],
    concentration: '0.3-1.7%'
  },

  // ===== ZWIĄZKI Z MELISY =====
  'kwas_rozmarynowy': {
    id: 'kwas_rozmarynowy',
    name: 'Kwas rozmarynowy',
    nameEN: 'Rosmarinic acid',
    formula: 'C₁₈H₁₆O₈',
    smiles: 'OC(=O)C(CC1=CC(=C(C=C1)O)O)OC(=O)C=CC2=CC(=C(C=C2)O)O',
    molarMass: 360.31,
    effects: ['antyoksydacyjne', 'przeciwzapalne', 'przeciwwirusowe', 'uspokajające'],
    description: 'Ester kwasu kawowego i kwasu 3,4-dihydroksyfenylomlekowego. Silny antyoksydant.',
    mechanism: 'Neutralizuje wolne rodniki, hamuje COX-2, moduluje receptory GABA',
    sources: ['Melisa (Melissa officinalis)', 'Rozmaryn (Rosmarinus officinalis)', 'Szałwia (Salvia officinalis)'],
    concentration: '2-6% w liściach melisy'
  },

  // ===== ZWIĄZKI Z WALERIANI =====
  'kwas_walerenowy': {
    id: 'kwas_walerenowy',
    name: 'Kwas walerenowy',
    nameEN: 'Valerenic acid',
    formula: 'C₁₅H₂₂O₂',
    smiles: 'CC1CCC2C(C1)C(=CC(=C2C)C(=O)O)C',
    molarMass: 234.33,
    effects: ['uspokajające', 'nasenne', 'rozkurczowe'],
    description: 'Główny seskwiterpen waleriany odpowiedzialny za działanie uspokajające.',
    mechanism: 'Moduluje receptory GABA-A, zwiększa stężenie GABA w synapsach',
    sources: ['Waleriana (Valeriana officinalis)'],
    concentration: '0.3-0.8%'
  },

  // ===== ZWIĄZKI Z RUMIANKU =====
  'apigenina': {
    id: 'apigenina',
    name: 'Apigenina',
    nameEN: 'Apigenin',
    formula: 'C₁₅H₁₀O₅',
    smiles: 'OC1=CC(=C2C(=O)C=C(OC2=C1)C3=CC=C(C=C3)O)O',
    molarMass: 270.24,
    effects: ['uspokajające', 'przeciwzapalne', 'antyoksydacyjne', 'przeciwnowotworowe'],
    description: 'Flawon występujący w rumianku. Silne działanie anksjolityczne.',
    mechanism: 'Agonista receptorów benzodiazepinowych, hamuje COX-2',
    sources: ['Rumianek (Matricaria chamomilla)', 'Pietruszka', 'Seler'],
    concentration: '0.8-1.2% w kwiatostanach rumianku'
  },
  'chamazulen': {
    id: 'chamazulen',
    name: 'Chamazulen',
    nameEN: 'Chamazulene',
    formula: 'C₁₄H₁₆',
    smiles: 'CC1=CC2=C(C=CC=C2C(=C1)C)C',
    molarMass: 184.28,
    effects: ['przeciwzapalne', 'antyoksydacyjne', 'gastroprotekcyjne'],
    description: 'Niebieski seskwiterpen powstający podczas destylacji rumianku. Nadaje olejkowi niebieski kolor.',
    mechanism: 'Hamuje 5-lipooksygenazę i syntezę leukotrienów',
    sources: ['Rumianek (Matricaria chamomilla)', 'Piołun (Artemisia)'],
    concentration: '1-15% w olejku eterycznym'
  },

  // ===== ZWIĄZKI Z MIĘTY =====
  'mentol': {
    id: 'mentol',
    name: 'Mentol',
    nameEN: 'Menthol',
    formula: 'C₁₀H₂₀O',
    smiles: 'CC(C)C1CCC(C)CC1O',
    molarMass: 156.27,
    effects: ['przeciwbólowe', 'rozkurczowe', 'wykrztuśne'],
    description: 'Cykliczny alkohol monoterpenowy o charakterystycznym chłodzącym działaniu.',
    mechanism: 'Aktywuje receptory TRPM8 (chłodu), blokuje kanały sodowe',
    sources: ['Mięta pieprzowa (Mentha piperita)', 'Mięta polna'],
    concentration: '30-55% w olejku miętowym'
  },

  // ===== ZWIĄZKI Z DZIURAWCA =====
  'hyperycyna': {
    id: 'hyperycyna',
    name: 'Hyperycyna',
    nameEN: 'Hypericin',
    formula: 'C₃₀H₁₆O₈',
    smiles: 'CC1=CC(=O)C2=C(C1=O)C3=C(C=C4C(=O)C(=CC(=O)C4=C3O)C)C5=C2C(=CC(=C5O)O)O',
    molarMass: 504.44,
    effects: ['antydepresyjne', 'przeciwwirusowe', 'przeciwnowotworowe'],
    description: 'Czerwony pigment dziurawca, silne działanie antydepresyjne.',
    mechanism: 'Hamuje wychwyt zwrotny serotoniny, dopaminy i noradrenaliny. UWAGA: fotouczulający!',
    sources: ['Dziurawiec (Hypericum perforatum)'],
    concentration: '0.05-0.3%',
    toxicity: 'Fotosensybilizacja! Unikać ekspozycji na słońce podczas stosowania.'
  },
  'hyperforyna': {
    id: 'hyperforyna',
    name: 'Hyperforyna',
    nameEN: 'Hyperforin',
    formula: 'C₃₅H₅₂O₄',
    smiles: 'CC(C)CC(=O)C1=C(O)C(CC=C(C)C)=C(O)C(C(CC=C(C)C)(CC=C(C)C)C(C)=O)=C1CC=C(C)C',
    molarMass: 536.78,
    effects: ['antydepresyjne', 'antybakteryjne'],
    description: 'Główny związek antydepresyjny dziurawca, pochodna floroglucynolu.',
    mechanism: 'Hamuje wychwyt zwrotny neuroprzekaźników, aktywuje kanały TRPC6',
    sources: ['Dziurawiec (Hypericum perforatum)'],
    concentration: '2-5%',
    toxicity: 'Interakcje z wieloma lekami (CYP3A4)!'
  },

  // ===== ZWIĄZKI Z ŻEŃSZENIA =====
  'ginsenozyd_Rg1': {
    id: 'ginsenozyd_Rg1',
    name: 'Ginsenozyd Rg1',
    nameEN: 'Ginsenoside Rg1',
    formula: 'C₄₂H₇₂O₁₄',
    smiles: 'CC(C)=CCCC(C)(OC1OC(CO)C(O)C(O)C1O)C2CCC3(C)C(CCC4C5(C)CCC(OC6OC(CO)C(O)C(O)C6O)C(C)(C)C5CCC34C)C2',
    molarMass: 801.01,
    effects: ['immunostymulujące', 'antyoksydacyjne', 'kardioprotekcyjne'],
    description: 'Saponina triterpenowa z żeńszenia, działanie adaptogenne.',
    mechanism: 'Moduluje oś HPA, zwiększa syntezę NO, działa neuroprotekcyjnie',
    sources: ['Żeńszeń (Panax ginseng)', 'Żeńszeń amerykański (Panax quinquefolius)'],
    concentration: '0.5-2%'
  },

  // ===== ZWIĄZKI Z OSTROPESTU =====
  'sylimaryna': {
    id: 'sylimaryna',
    name: 'Sylimaryna (Silibinina)',
    nameEN: 'Silymarin (Silibinin)',
    formula: 'C₂₅H₂₂O₁₀',
    smiles: 'COC1=CC(=CC(=C1O)OC)C2OC3=CC(=CC(=C3C(=O)C2O)O)C4=CC(=C(C=C4)O)OC',
    molarMass: 482.44,
    effects: ['hepatoprotekcyjne', 'antyoksydacyjne', 'przeciwnowotworowe'],
    description: 'Kompleks flawonolignanów z ostropestu. Złoty standard w ochronie wątroby.',
    mechanism: 'Stabilizuje błony hepatocytów, stymuluje regenerację wątroby, neutralizuje wolne rodniki',
    sources: ['Ostropest plamisty (Silybum marianum)'],
    concentration: '1.5-3% w nasionach',
    toxicity: 'Bardzo niska, dobrze tolerowana'
  },

  // ===== ZWIĄZKI Z ALOESU =====
  'aloina': {
    id: 'aloina',
    name: 'Aloina (Barbaloina)',
    nameEN: 'Aloin',
    formula: 'C₂₁H₂₂O₉',
    smiles: 'OCC1OC(C2=CC3=C(C(=O)CC(O)C3=C(O)C=C2)C)C(O)C(O)C1O',
    molarMass: 418.39,
    effects: ['moczopędne', 'żółciopędne'],
    description: 'Glikozyd antrachinowy o silnym działaniu przeczyszczającym.',
    mechanism: 'Zwiększa sekrecję wody i elektrolitów do jelita, pobudza perystaltykę',
    sources: ['Aloes (Aloe vera)', 'Aloe ferox'],
    concentration: '15-40% w soku z liści',
    toxicity: 'Może powodować skurcze jelit, nie stosować długotrwale!'
  },
  'acemannan': {
    id: 'acemannan',
    name: 'Acemannan',
    nameEN: 'Acemannan',
    formula: 'Polisacharyd mannozy acetylowanej',
    smiles: 'CC(=O)OC1C(OC(CO)C(O)C1O)OC2C(O)C(OC(CO)C2O)O', // uproszczony fragment
    molarMass: 50000, // polimer
    effects: ['immunostymulujące', 'przeciwwirusowe', 'gastroprotekcyjne'],
    description: 'Polisacharyd z żelu aloesowego, silne działanie immunomodulujące.',
    mechanism: 'Aktywuje makrofagi, zwiększa produkcję cytokin',
    sources: ['Aloes (Aloe vera)'],
    concentration: '0.2-0.5% żelu'
  },

  // ===== ZWIĄZKI Z POKRZYWY =====
  'beta_sitosterol': {
    id: 'beta_sitosterol',
    name: 'β-Sitosterol',
    nameEN: 'Beta-sitosterol',
    formula: 'C₂₉H₅₀O',
    smiles: 'CCC(CCC(C)C1CCC2C1(CCC3C2CC=C4C3(CCC(C4)O)C)C)C(C)C',
    molarMass: 414.71,
    effects: ['przeciwzapalne', 'hipoglikemiczne'],
    description: 'Fitosterol o działaniu łagodzącym objawy przerostu prostaty (BPH).',
    mechanism: 'Hamuje 5α-reduktazę, blokuje wiązanie DHT',
    sources: ['Pokrzywa (Urtica dioica)', 'Palma sabałowa', 'Oleje roślinne'],
    concentration: '0.03-0.06%'
  },

  // ===== ZWIĄZKI Z MNISZKA =====
  'taraksasterol': {
    id: 'taraksasterol',
    name: 'Taraksasterol',
    nameEN: 'Taraxasterol',
    formula: 'C₃₀H₅₀O',
    smiles: 'CC(=C)C1CCC2(C)C(CCC3(C)C2CC=C4C5CC(C)(C)CCC5(C)CCC34C)C1',
    molarMass: 426.72,
    effects: ['przeciwzapalne', 'hepatoprotekcyjne', 'żółciopędne'],
    description: 'Triterpen z mniszka lekarskiego o działaniu żółciopędnym.',
    mechanism: 'Stymuluje produkcję żółci, działa hepatoprotekcyjnie',
    sources: ['Mniszek lekarski (Taraxacum officinale)'],
    concentration: '0.1-0.5%'
  },

  // ===== ZWIĄZKI Z LAWENDY =====
  'linalol': {
    id: 'linalol',
    name: 'Linalol',
    nameEN: 'Linalool',
    formula: 'C₁₀H₁₈O',
    smiles: 'CC(=CCC/C(=C/CO)/C)C',
    molarMass: 154.25,
    effects: ['uspokajające', 'przeciwbólowe', 'antybakteryjne'],
    description: 'Monoterpenoid o przyjemnym kwiatowym zapachu. Główny składnik olejku lawendowego.',
    mechanism: 'Moduluje receptory GABA-A, hamuje kanały wapniowe',
    sources: ['Lawenda (Lavandula angustifolia)', 'Bazylia', 'Kolendra'],
    concentration: '25-45% w olejku lawendowym'
  },

  // ===== ZWIĄZKI Z GŁOGU =====
  'witeksyna': {
    id: 'witeksyna',
    name: 'Witeksyna',
    nameEN: 'Vitexin',
    formula: 'C₂₁H₂₀O₁₀',
    smiles: 'OCC1OC(C2=C(O)C=C(O)C3=C2OC(=CC3=O)C4=CC=C(C=C4)O)C(O)C(O)C1O',
    molarMass: 432.38,
    effects: ['kardioprotekcyjne', 'hipotensyjne', 'antyoksydacyjne'],
    description: 'Flawonoidy C-glikozyd z głogu, działanie kardioprotekcyjne.',
    mechanism: 'Rozszerza naczynia wieńcowe, zwiększa siłę skurczu serca',
    sources: ['Głóg (Crataegus)', 'Męczennica (Passiflora)'],
    concentration: '0.1-0.5%'
  },

  // ===== KWAS ASKORBINOWY (dla odniesienia) =====
  'kwas_askorbinowy': {
    id: 'kwas_askorbinowy',
    name: 'Kwas askorbinowy',
    nameEN: 'Ascorbic acid',
    formula: 'C₆H₈O₆',
    smiles: 'OCC(O)C1OC(=O)C(=C1O)O',
    molarMass: 176.12,
    effects: ['antyoksydacyjne', 'immunostymulujące'],
    description: 'Witamina C - silny antyoksydant i kofaktor wielu enzymów.',
    mechanism: 'Donor elektronów, regeneruje witaminę E, wspiera syntezę kolagenu',
    sources: ['Dzika róża', 'Acerola', 'Papryka', 'Cytrusy', 'Natka pietruszki'],
    concentration: '0.5-2% w dzikiej róży'
  }
};

// ===== ROŚLINY LECZNICZE =====
export const MEDICINAL_PLANTS: MedicinalPlant[] = [
  {
    id: 'czosnek',
    namePL: 'Czosnek',
    nameEN: 'Garlic',
    nameLatin: 'Allium sativum',
    category: 'WARZYWA',
    family: 'Amaryllidaceae (amarylkowate)',
    compounds: [ACTIVE_COMPOUNDS.allicyna, ACTIVE_COMPOUNDS.ajoene, ACTIVE_COMPOUNDS.alliina],
    therapeuticUses: [
      'Infekcje bakteryjne i grzybicze',
      'Nadciśnienie tętnicze',
      'Hipercholesterolemia',
      'Miażdżyca',
      'Profilaktyka zakrzepicy'
    ],
    traditionalUses: [
      'Naturalny antybiotyk',
      'Wsparcie odporności',
      'Pasożyty jelitowe',
      'Przeziębienia i grypa'
    ],
    dosage: [
      { form: 'Świeży czosnek', amount: '2-4 ząbki', frequency: 'dziennie' },
      { form: 'Ekstrakt standaryzowany', amount: '600-1200 mg', frequency: 'dziennie' },
      { form: 'Olejek czosnkowy', amount: '2-4 mg allicyny', frequency: 'dziennie' }
    ],
    contraindications: [
      'Zaburzenia krzepnięcia krwi',
      'Przed zabiegami chirurgicznymi (odstawić 7-10 dni wcześniej)',
      'Jednoczesne stosowanie leków przeciwzakrzepowych'
    ],
    interactions: [
      'Warfaryna, heparyna - zwiększone ryzyko krwawień',
      'Leki przeciwpłytkowe (aspiryna, klopidogrel)',
      'Leki na HIV (sakwinawir) - obniżenie stężenia'
    ],
    safetyNotes: [
      '✅ Ogólnie bezpieczny w dawkach kulinarnych',
      '⚠️ Może powodować niestrawność, zgagę',
      '⚠️ Charakterystyczny zapach (metabolity przez skórę)',
      '🚫 Nie stosować u niemowląt'
    ]
  },
  {
    id: 'kurkuma',
    namePL: 'Kurkuma',
    nameEN: 'Turmeric',
    nameLatin: 'Curcuma longa',
    category: 'PRZYPRAWY',
    family: 'Zingiberaceae (imbirowate)',
    compounds: [ACTIVE_COMPOUNDS.kurkumina],
    therapeuticUses: [
      'Choroby zapalne stawów (RZS, OA)',
      'Choroby zapalne jelit (IBD)',
      'Wsparcie funkcji wątroby',
      'Zespół metaboliczny',
      'Profilaktyka nowotworowa'
    ],
    traditionalUses: [
      'Ayurveda: "złoty lek" na wszystko',
      'Problemy trawienne',
      'Gojenie ran',
      'Choroby skóry'
    ],
    dosage: [
      { form: 'Kurkumina standaryzowana', amount: '500-2000 mg', frequency: 'dziennie' },
      { form: 'Kurkuma w proszku', amount: '1-3 g', frequency: 'dziennie z pieprzem!' },
      { form: 'Złote mleko', amount: '1 łyżeczka', frequency: 'z tłuszczem i pieprzem' }
    ],
    contraindications: [
      'Kamica żółciowa (pobudza produkcję żółci)',
      'Ciąża (wysokie dawki)',
      'Przed zabiegami chirurgicznymi'
    ],
    interactions: [
      'Leki przeciwzakrzepowe - zwiększone ryzyko krwawień',
      'Leki na cukrzycę - nasilenie hipoglikemii',
      'Leki na nadciśnienie - nasilenie działania'
    ],
    safetyNotes: [
      '✅ GRAS - ogólnie uznana za bezpieczną',
      '💡 Biodostępność zwiększa piperyna (pieprz) 20x!',
      '💡 Wymaga tłuszczu do wchłonięcia',
      '⚠️ Może barwić zęby i skórę na żółto'
    ]
  },
  {
    id: 'imbir',
    namePL: 'Imbir',
    nameEN: 'Ginger',
    nameLatin: 'Zingiber officinale',
    category: 'KORZENIE',
    family: 'Zingiberaceae (imbirowate)',
    compounds: [ACTIVE_COMPOUNDS.gingerol, ACTIVE_COMPOUNDS.shogaol],
    therapeuticUses: [
      'Nudności i wymioty (ciąża, chemioterapia)',
      'Choroba lokomocyjna',
      'Bóle menstruacyjne',
      'Osteoartroza',
      'Migreny'
    ],
    traditionalUses: [
      'Problemy trawienne',
      'Przeziębienia',
      'Rozgrzewanie organizmu',
      'Ból gardła'
    ],
    dosage: [
      { form: 'Świeży korzeń', amount: '1-3 g', frequency: 'dziennie' },
      { form: 'Suszony imbir', amount: '250-500 mg', frequency: '2-4x dziennie' },
      { form: 'Herbata imbirowa', amount: '1-2 plastry', frequency: 'w szklance wrzątku' }
    ],
    contraindications: [
      'Kamica żółciowa',
      'Choroba wrzodowa (w fazie zaostrzenia)'
    ],
    interactions: [
      'Leki przeciwzakrzepowe - ostrożność',
      'Leki na cukrzycę - monitorować glikemię',
      'Leki na nadciśnienie'
    ],
    safetyNotes: [
      '✅ Bezpieczny w dawkach do 4 g/dzień',
      '✅ Bezpieczny w ciąży (nudności!) do 1 g/dzień',
      '⚠️ Może powodować zgagę w wysokich dawkach'
    ]
  },
  {
    id: 'echinacea',
    namePL: 'Jeżówka purpurowa',
    nameEN: 'Purple Coneflower',
    nameLatin: 'Echinacea purpurea',
    category: 'ZIOŁA',
    family: 'Asteraceae (astrowate)',
    compounds: [ACTIVE_COMPOUNDS.echinakozyd],
    therapeuticUses: [
      'Profilaktyka i leczenie przeziębień',
      'Infekcje górnych dróg oddechowych',
      'Wsparcie układu odpornościowego',
      'Gojenie ran (zewnętrznie)'
    ],
    traditionalUses: [
      'Indianie: ukąszenia węży, ból zębów',
      'Infekcje',
      'Oczyszczanie krwi'
    ],
    dosage: [
      { form: 'Sok z ziela', amount: '6-9 ml', frequency: 'dziennie' },
      { form: 'Nalewka', amount: '2.5 ml', frequency: '3x dziennie' },
      { form: 'Kapsułki', amount: '300-500 mg', frequency: '3x dziennie' }
    ],
    contraindications: [
      'Choroby autoimmunologiczne',
      'AIDS/HIV',
      'Stwardnienie rozsiane',
      'Gruźlica',
      'Alergia na astrowate'
    ],
    interactions: [
      'Leki immunosupresyjne - osłabienie działania',
      'Leki metabolizowane przez CYP3A4'
    ],
    safetyNotes: [
      '⚠️ Nie stosować dłużej niż 8 tygodni ciągle',
      '⚠️ Może wywoływać reakcje alergiczne',
      '✅ Najskuteczniejsza na początku infekcji'
    ]
  },
  {
    id: 'melisa',
    namePL: 'Melisa lekarska',
    nameEN: 'Lemon Balm',
    nameLatin: 'Melissa officinalis',
    category: 'ZIOŁA',
    family: 'Lamiaceae (jasnotowate)',
    compounds: [ACTIVE_COMPOUNDS.kwas_rozmarynowy],
    therapeuticUses: [
      'Zaburzenia snu',
      'Stany lękowe',
      'Opryszczka (zewnętrznie)',
      'Problemy trawienne',
      'Nadczynność tarczycy (łagodna)'
    ],
    traditionalUses: [
      'Uspokojenie nerwów',
      'Bóle głowy',
      'Wzdęcia',
      'Kołatanie serca'
    ],
    dosage: [
      { form: 'Herbata z liści', amount: '1.5-4.5 g', frequency: '3x dziennie' },
      { form: 'Ekstrakt', amount: '300-600 mg', frequency: 'dziennie' },
      { form: 'Krem na opryszczkę', amount: '1% ekstraktu', frequency: '2-4x dziennie' }
    ],
    contraindications: [
      'Niedoczynność tarczycy',
      'Ciąża i karmienie (brak danych)'
    ],
    interactions: [
      'Leki na tarczycę',
      'Sedatywy - nasilenie działania',
      'Leki przeciw HIV'
    ],
    safetyNotes: [
      '✅ Ogólnie bardzo bezpieczna',
      '✅ Można łączyć z walerianą',
      '💡 Świeże liście do herbaty najlepsze'
    ]
  },
  {
    id: 'waleriana',
    namePL: 'Waleriana lekarska',
    nameEN: 'Valerian',
    nameLatin: 'Valeriana officinalis',
    category: 'KORZENIE',
    family: 'Caprifoliaceae (przewiertniowate)',
    compounds: [ACTIVE_COMPOUNDS.kwas_walerenowy],
    therapeuticUses: [
      'Bezsenność',
      'Zaburzenia lękowe',
      'Napięcie nerwowe',
      'Zespół niespokojnych nóg'
    ],
    traditionalUses: [
      'Problemy ze snem',
      'Nerwowość',
      'Bóle głowy',
      'Histeria (historycznie)'
    ],
    dosage: [
      { form: 'Ekstrakt', amount: '300-600 mg', frequency: '30-60 min przed snem' },
      { form: 'Nalewka', amount: '2-3 ml', frequency: 'przed snem' },
      { form: 'Herbata z korzenia', amount: '2-3 g', frequency: 'wieczorem' }
    ],
    contraindications: [
      'Ciąża i karmienie',
      'Dzieci poniżej 3 lat'
    ],
    interactions: [
      'Benzodiazepiny - nasilenie sedacji',
      'Barbiturany',
      'Alkohol',
      'Inne sedatywy'
    ],
    safetyNotes: [
      '⚠️ Może powodować senność - nie prowadzić pojazdów!',
      '⚠️ Efekt pełny po 2-4 tygodniach stosowania',
      '⚠️ Charakterystyczny nieprzyjemny zapach',
      '💡 Można łączyć z melisą i chmielom'
    ]
  },
  {
    id: 'rumianek',
    namePL: 'Rumianek pospolity',
    nameEN: 'German Chamomile',
    nameLatin: 'Matricaria chamomilla',
    category: 'ZIOŁA',
    family: 'Asteraceae (astrowate)',
    compounds: [ACTIVE_COMPOUNDS.apigenina, ACTIVE_COMPOUNDS.chamazulen],
    therapeuticUses: [
      'Zaburzenia trawienne',
      'Stany zapalne skóry',
      'Zaburzenia snu',
      'Stany lękowe',
      'Infekcje jamy ustnej'
    ],
    traditionalUses: [
      'Kolki u niemowląt',
      'Bóle brzucha',
      'Uspokojenie',
      'Płukanie oczu'
    ],
    dosage: [
      { form: 'Herbata z kwiatostanów', amount: '3-4 g', frequency: '3-4x dziennie' },
      { form: 'Ekstrakt płynny', amount: '1-4 ml', frequency: '3x dziennie' },
      { form: 'Kąpiel', amount: '50 g kwiatów', frequency: 'na wannę' }
    ],
    contraindications: [
      'Alergia na astrowate (złożone)',
      'Ciąża (duże dawki)'
    ],
    interactions: [
      'Leki przeciwzakrzepowe - teoretyczne ryzyko',
      'Cyklosporyna - zwiększenie stężenia'
    ],
    safetyNotes: [
      '✅ Jeden z najbezpieczniejszych ziół',
      '✅ Można stosować u niemowląt',
      '⚠️ Rzadko: reakcje alergiczne u osób uczulonych na astrowate'
    ]
  },
  {
    id: 'dziurawiec',
    namePL: 'Dziurawiec zwyczajny',
    nameEN: "St. John's Wort",
    nameLatin: 'Hypericum perforatum',
    category: 'ZIOŁA',
    family: 'Hypericaceae (dziurawcowate)',
    compounds: [ACTIVE_COMPOUNDS.hyperycyna, ACTIVE_COMPOUNDS.hyperforyna],
    therapeuticUses: [
      'Depresja łagodna do umiarkowanej',
      'Zaburzenia lękowe',
      'Zaburzenia snu',
      'Zespół napięcia przedmiesiączkowego',
      'Menopauzalne wahania nastroju'
    ],
    traditionalUses: [
      'Gojenie ran (olejek)',
      'Nerwica',
      'Problemy trawienne',
      'Oparzenia'
    ],
    dosage: [
      { form: 'Ekstrakt standaryzowany', amount: '300 mg (0.3% hyperycyny)', frequency: '3x dziennie' },
      { form: 'Nalewka', amount: '2-4 ml', frequency: '3x dziennie' },
      { form: 'Olejek (zewnętrznie)', amount: 'na skórę', frequency: 'wg potrzeb' }
    ],
    contraindications: [
      'Ciężka depresja',
      'Choroba afektywna dwubiegunowa',
      'Ciąża i karmienie',
      'Przed zabiegami chirurgicznymi (2 tyg. przed)'
    ],
    interactions: [
      '⚠️ LICZNE INTERAKCJE przez indukcję CYP3A4!',
      'Doustne środki antykoncepcyjne - OSŁABIENIE!',
      'Cyklosporyna, takrolimus - odrzucenie przeszczepu!',
      'Leki na HIV (inhibitory proteazy)',
      'Digoksyna - obniżenie stężenia',
      'Warfaryna - osłabienie działania',
      'SSRI, SNRI - zespół serotoninowy!',
      'Tryptany - zespół serotoninowy'
    ],
    safetyNotes: [
      '🔴 FOTOSENSYBILIZACJA! Unikać słońca i solarium!',
      '🔴 Odstawić min. 2 tygodnie przed operacją!',
      '⚠️ Efekt po 4-6 tygodniach stosowania',
      '⚠️ Nie łączyć z lekami antydepresyjnymi!',
      '💡 Skuteczność potwierdzona w badaniach klinicznych'
    ]
  },
  {
    id: 'ostropest',
    namePL: 'Ostropest plamisty',
    nameEN: 'Milk Thistle',
    nameLatin: 'Silybum marianum',
    category: 'ZIOŁA',
    family: 'Asteraceae (astrowate)',
    compounds: [ACTIVE_COMPOUNDS.sylimaryna],
    therapeuticUses: [
      'Choroby wątroby (marskość, stłuszczenie)',
      'Uszkodzenie wątroby (alkohol, leki)',
      'Zatrucie muchomorem sromotnikowym',
      'Kamica żółciowa',
      'Ochrona wątroby podczas chemioterapii'
    ],
    traditionalUses: [
      'Problemy z wątrobą',
      'Żółtaczka',
      'Zaburzenia trawienia',
      'Wspieranie laktacji'
    ],
    dosage: [
      { form: 'Ekstrakt (70-80% sylimaryny)', amount: '200-400 mg', frequency: '2-3x dziennie' },
      { form: 'Nasiona mielone', amount: '12-15 g', frequency: 'dziennie' },
      { form: 'Herbata', amount: '3-5 g nasion', frequency: '3x dziennie' }
    ],
    contraindications: [
      'Alergia na astrowate',
      'Nowotwory hormonozależne (estrogenne działanie)'
    ],
    interactions: [
      'Leki metabolizowane przez CYP2C9 - możliwe nasilenie',
      'Leki na cukrzycę - monitorować glikemię'
    ],
    safetyNotes: [
      '✅ Bardzo dobrze tolerowany',
      '✅ Stosowany w leczeniu zatruć!',
      '⚠️ Rzadko: biegunka, wzdęcia',
      '💡 Skuteczność potwierdzona w badaniach'
    ]
  },
  {
    id: 'zenszen',
    namePL: 'Żeńszeń koreański',
    nameEN: 'Korean Ginseng',
    nameLatin: 'Panax ginseng',
    category: 'KORZENIE',
    family: 'Araliaceae (araliowate)',
    compounds: [ACTIVE_COMPOUNDS.ginsenozyd_Rg1],
    therapeuticUses: [
      'Zmęczenie i osłabienie',
      'Wsparcie funkcji poznawczych',
      'Cukrzyca typu 2',
      'Zaburzenia erekcji',
      'Wsparcie układu odpornościowego'
    ],
    traditionalUses: [
      'Adaptogen - odporność na stres',
      'Długowieczność',
      'Witalność',
      'Rekonwalescencja'
    ],
    dosage: [
      { form: 'Korzeń suszony', amount: '0.5-2 g', frequency: 'dziennie' },
      { form: 'Ekstrakt standaryzowany', amount: '200-400 mg', frequency: 'dziennie' },
      { form: 'Nalewka', amount: '1-2 ml', frequency: '2x dziennie' }
    ],
    contraindications: [
      'Nadciśnienie tętnicze (niekontrolowane)',
      'Bezsenność',
      'Nowotwory hormonozależne',
      'Ciąża i karmienie',
      'Dzieci'
    ],
    interactions: [
      'Warfaryna - możliwe osłabienie',
      'Insulina, leki hipoglikemiczne',
      'IMAO - możliwe interakcje',
      'Kofeina - nasilenie pobudzenia'
    ],
    safetyNotes: [
      '⚠️ Stosować cyklicznie: 2-3 tyg. przerwy co 2-3 miesiące',
      '⚠️ Może podnosić ciśnienie',
      '⚠️ Nie stosować wieczorem (bezsenność)',
      '💡 "Adaptogen" - pomaga dostosować się do stresu'
    ]
  },
  {
    id: 'aloes',
    namePL: 'Aloes zwyczajny',
    nameEN: 'Aloe Vera',
    nameLatin: 'Aloe vera (A. barbadensis)',
    category: 'ZIOŁA',
    family: 'Asphodelaceae',
    compounds: [ACTIVE_COMPOUNDS.aloina, ACTIVE_COMPOUNDS.acemannan],
    therapeuticUses: [
      'Oparzenia i rany (żel zewnętrznie)',
      'Łuszczyca, egzema',
      'Cukrzyca (doustnie - ostrożnie)',
      'Zapalenie błony śluzowej jamy ustnej',
      'Zaparcia (sok - krótkotrwale!)'
    ],
    traditionalUses: [
      'Gojenie ran',
      'Oparzenia słoneczne',
      'Nawilżanie skóry',
      'Przeczyszczenie'
    ],
    dosage: [
      { form: 'Żel zewnętrznie', amount: 'wg potrzeb', frequency: '2-4x dziennie' },
      { form: 'Sok aloesowy (bez aloiny)', amount: '15-30 ml', frequency: '2x dziennie' },
      { form: 'Kapsułki z żelem', amount: '100-200 mg', frequency: 'dziennie' }
    ],
    contraindications: [
      'Ciąża (sok z aloiną - poronny!)',
      'Niedrożność jelit',
      'Choroby zapalne jelit',
      'Dzieci poniżej 12 lat (doustnie)'
    ],
    interactions: [
      'Diuretyki - hipokaliemia',
      'Digoksyna - zwiększone ryzyko toksyczności',
      'Leki na cukrzycę - nasilenie hipoglikemii'
    ],
    safetyNotes: [
      '✅ Żel zewnętrznie - bardzo bezpieczny',
      '🔴 Sok z aloiną - NIE dłużej niż 1-2 tygodnie!',
      '🔴 Aloina może powodować skurcze jelit, odwodnienie',
      '💡 Wybieraj produkty "decolorized" (bez aloiny) do użytku wewnętrznego'
    ]
  },
  {
    id: 'pokrzywa',
    namePL: 'Pokrzywa zwyczajna',
    nameEN: 'Stinging Nettle',
    nameLatin: 'Urtica dioica',
    category: 'ZIOŁA',
    family: 'Urticaceae (pokrzywowate)',
    compounds: [ACTIVE_COMPOUNDS.beta_sitosterol],
    therapeuticUses: [
      'Przerost prostaty (BPH) - korzeń',
      'Alergia sezonowa (liście)',
      'Reumatoidalne zapalenie stawów',
      'Stany zapalne dróg moczowych',
      'Niedokrwistość (bogata w żelazo)'
    ],
    traditionalUses: [
      'Oczyszczanie krwi',
      'Problemy skórne',
      'Reumatyzm',
      'Wzmocnienie włosów'
    ],
    dosage: [
      { form: 'Liście - herbata', amount: '3-4 g', frequency: '3x dziennie' },
      { form: 'Korzeń (BPH)', amount: '300-600 mg', frequency: '2x dziennie' },
      { form: 'Sok ze świeżych liści', amount: '10-15 ml', frequency: '3x dziennie' }
    ],
    contraindications: [
      'Obrzęki z niewydolności serca/nerek',
      'Ciąża (działanie na macicę)'
    ],
    interactions: [
      'Diuretyki - nasilenie działania',
      'Leki hipotensyjne',
      'Leki przeciwcukrzycowe',
      'NLPZ - addytywne działanie przeciwzapalne'
    ],
    safetyNotes: [
      '✅ Ogólnie bardzo bezpieczna',
      '⚠️ Może nasilać działanie moczopędne',
      '💡 Bogata w witaminy i minerały (żelazo, krzem)',
      '💡 Suszone liście nie parzą!'
    ]
  },
  {
    id: 'mniszek',
    namePL: 'Mniszek lekarski',
    nameEN: 'Dandelion',
    nameLatin: 'Taraxacum officinale',
    category: 'ZIOŁA',
    family: 'Asteraceae (astrowate)',
    compounds: [ACTIVE_COMPOUNDS.taraksasterol],
    therapeuticUses: [
      'Zaburzenia trawienne',
      'Wsparcie funkcji wątroby',
      'Działanie moczopędne',
      'Zatrzymanie płynów',
      'Lekka nadwaga'
    ],
    traditionalUses: [
      'Oczyszczanie wątroby',
      'Problemy skórne',
      'Reumatyzm',
      'Zaparcia'
    ],
    dosage: [
      { form: 'Liście - herbata', amount: '4-10 g', frequency: '3x dziennie' },
      { form: 'Korzeń - herbata', amount: '3-4 g', frequency: '3x dziennie' },
      { form: 'Ekstrakt', amount: '500-2000 mg', frequency: 'dziennie' }
    ],
    contraindications: [
      'Kamica żółciowa',
      'Niedrożność dróg żółciowych',
      'Alergia na astrowate'
    ],
    interactions: [
      'Diuretyki - hipokaliemia',
      'Antybiotyki chinolonowe - zmniejszone wchłanianie',
      'Lit - zwiększenie stężenia'
    ],
    safetyNotes: [
      '✅ Bardzo bezpieczny',
      '⚠️ Działanie moczopędne - uzupełniać potas',
      '💡 Młode liście jadalne (sałatki)',
      '💡 Korzeń prażony jako substytut kawy'
    ]
  },
  {
    id: 'lawenda',
    namePL: 'Lawenda wąskolistna',
    nameEN: 'Lavender',
    nameLatin: 'Lavandula angustifolia',
    category: 'ZIOŁA',
    family: 'Lamiaceae (jasnotowate)',
    compounds: [ACTIVE_COMPOUNDS.linalol],
    therapeuticUses: [
      'Zaburzenia lękowe',
      'Bezsenność',
      'Napięciowy ból głowy',
      'Rany i oparzenia (olejek)',
      'Bóle mięśniowe'
    ],
    traditionalUses: [
      'Uspokojenie',
      'Aromaterapia',
      'Odstraszanie owadów',
      'Perfumeria'
    ],
    dosage: [
      { form: 'Olejek eteryczny (aromaterapia)', amount: '2-4 krople', frequency: 'do dyfuzora' },
      { form: 'Herbata z kwiatów', amount: '1-2 g', frequency: '3x dziennie' },
      { form: 'Kapsułki (Silexan)', amount: '80-160 mg', frequency: 'dziennie' }
    ],
    contraindications: [
      'Ciąża (pierwszy trymestr)',
      'Alergia na jasnotowate'
    ],
    interactions: [
      'Sedatywy - nasilenie działania',
      'Leki metabolizowane przez CYP3A4 (olejek eteryczny)'
    ],
    safetyNotes: [
      '✅ Bardzo bezpieczna',
      '⚠️ Olejek eteryczny - nie stosować doustnie bez konsultacji!',
      '⚠️ U dzieci olejek może powodować ginekomastię',
      '💡 Silexan (Lasea) - zarejestrowany lek w EU'
    ]
  },
  {
    id: 'glog',
    namePL: 'Głóg dwuszyjkowy',
    nameEN: 'Hawthorn',
    nameLatin: 'Crataegus laevigata',
    category: 'ZIOŁA',
    family: 'Rosaceae (różowate)',
    compounds: [ACTIVE_COMPOUNDS.witeksyna],
    therapeuticUses: [
      'Niewydolność serca (NYHA I-II)',
      'Zaburzenia rytmu serca',
      'Nadciśnienie tętnicze (łagodne)',
      'Choroba wieńcowa',
      'Nerwica serca'
    ],
    traditionalUses: [
      'Serce i krążenie',
      'Uspokojenie',
      'Bezsenność',
      'Problemy trawienne'
    ],
    dosage: [
      { form: 'Ekstrakt (kwiatów i liści)', amount: '160-900 mg', frequency: 'dziennie' },
      { form: 'Herbata', amount: '3-4 g', frequency: '2-3x dziennie' },
      { form: 'Nalewka', amount: '1-2 ml', frequency: '3x dziennie' }
    ],
    contraindications: [
      'Nie jako jedyna terapia niewydolności serca!',
      'Ciąża i karmienie (brak danych)'
    ],
    interactions: [
      'Digoksyna - nasilenie działania',
      'Leki hipotensyjne - nasilenie',
      'Azotany',
      'Inhibitory PDE5 (sildenafil)'
    ],
    safetyNotes: [
      '✅ Bardzo bezpieczny przy prawidłowym stosowaniu',
      '⚠️ Efekt po 6-8 tygodniach',
      '🔴 Niewydolność serca - zawsze pod kontrolą lekarza!',
      '💡 Można łączyć z konwencjonalnym leczeniem'
    ]
  },
  {
    id: 'mieta',
    namePL: 'Mięta pieprzowa',
    nameEN: 'Peppermint',
    nameLatin: 'Mentha × piperita',
    category: 'ZIOŁA',
    family: 'Lamiaceae (jasnotowate)',
    compounds: [ACTIVE_COMPOUNDS.mentol],
    therapeuticUses: [
      'Zespół jelita drażliwego (IBS)',
      'Niestrawność',
      'Napięciowy ból głowy',
      'Przeziębienia (inhalacje)',
      'Świąd skóry'
    ],
    traditionalUses: [
      'Problemy trawienne',
      'Odświeżenie oddechu',
      'Bóle głowy',
      'Nudności'
    ],
    dosage: [
      { form: 'Herbata', amount: '1.5-3 g liści', frequency: '3x dziennie' },
      { form: 'Kapsułki dojelitowe (IBS)', amount: '0.2-0.4 ml olejku', frequency: '3x dziennie' },
      { form: 'Olejek (inhalacja)', amount: '3-4 krople', frequency: 'do wrzątku' }
    ],
    contraindications: [
      'Refluks żołądkowo-przełykowy (rozluźnia zwieracz!)',
      'Kamica żółciowa',
      'Dzieci poniżej 4 lat (olejek)',
      'Przepuklina rozworu przełykowego'
    ],
    interactions: [
      'Cyklosporyna - zwiększenie stężenia',
      'Leki metabolizowane przez CYP3A4'
    ],
    safetyNotes: [
      '✅ Herbata bardzo bezpieczna',
      '🔴 Olejek NIE dla niemowląt - ryzyko skurczu głośni!',
      '⚠️ Może nasilać zgagę',
      '💡 Kapsułki dojelitowe omijają żołądek'
    ]
  }
];

// ===== FUNKCJE POMOCNICZE =====
export const getPlantsByCategory = (category: string): MedicinalPlant[] => {
  return MEDICINAL_PLANTS.filter(p => p.category === category);
};

export const getPlantsByEffect = (effect: string): MedicinalPlant[] => {
  return MEDICINAL_PLANTS.filter(p => 
    p.compounds.some(c => c.effects.includes(effect as any))
  );
};

export const searchPlants = (query: string): MedicinalPlant[] => {
  const q = query.toLowerCase();
  return MEDICINAL_PLANTS.filter(p =>
    p.namePL.toLowerCase().includes(q) ||
    p.nameEN.toLowerCase().includes(q) ||
    p.nameLatin.toLowerCase().includes(q) ||
    p.therapeuticUses.some(u => u.toLowerCase().includes(q)) ||
    p.compounds.some(c => c.name.toLowerCase().includes(q))
  );
};

export const getCompoundById = (id: string): ActiveCompound | undefined => {
  return ACTIVE_COMPOUNDS[id];
};

export const getPlantById = (id: string): MedicinalPlant | undefined => {
  return MEDICINAL_PLANTS.find(p => p.id === id);
};
