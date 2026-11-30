/**
 * Panel generowania raportów produkcyjnych
 * Szczegółowe przepisy tworzenia substancji z dokładnymi proporcjami
 * z funkcją eksportu do PDF
 */

import React, { useState } from 'react';
import jsPDF from 'jspdf';

interface ProductionReportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat: (message: string) => void;
}

type ReportType = 'synthesis' | 'extraction' | 'purification' | 'solution' | 'cosmetic' | 'food' | 'cleaning';
type Scale = '10g' | '100g' | '1kg' | '10kg' | '100kg';

interface Ingredient {
  name: string;
  chemicalName?: string;
  cas?: string;
  amount: number;
  unit: 'g' | 'ml' | 'kg' | 'L' | 'szt' | 'krople';
  notes?: string;
}

interface ProductionStep {
  number: number;
  action: string;
  duration?: string;
  temperature?: string;
  details: string;
  warnings?: string[];
  tips?: string[];
}

interface ProductionTemplate {
  id: string;
  name: string;
  namePL: string;
  type: ReportType;
  description: string;
  baseScale: Scale;
  ingredients: Ingredient[];
  steps: ProductionStep[];
  equipment: string[];
  safetyLevel: 'bezpieczny' | 'ostrożność' | 'niebezpieczny';
  totalTime: string;
  difficulty: 'łatwy' | 'średni' | 'trudny';
  finalProduct: {
    name: string;
    expectedYield: string;
    appearance: string;
    storage: string;
  };
}

// Baza szablonów produkcyjnych
const PRODUCTION_TEMPLATES: ProductionTemplate[] = [
  // ============ ROZTWORY ============
  {
    id: 'nacl_solution',
    name: 'Saline Solution 0.9%',
    namePL: 'Sól fizjologiczna 0.9%',
    type: 'solution',
    description: 'Izotoniczny roztwór chlorku sodu używany w medycynie',
    baseScale: '1kg',
    ingredients: [
      { name: 'Sól kuchenna', chemicalName: 'Chlorek sodu (NaCl)', cas: '7647-14-5', amount: 9, unit: 'g', notes: 'Czysta, bez dodatków jodu' },
      { name: 'Woda destylowana', chemicalName: 'H₂O', amount: 991, unit: 'ml', notes: 'Lub woda przegotowana i ostudzona' }
    ],
    steps: [
      { number: 1, action: 'Odmierz wodę', duration: '1 min', details: 'Odmierz 991 ml wody destylowanej do czystego naczynia szklanego lub ze stali nierdzewnej', tips: ['Użyj miarki laboratoryjnej dla dokładności'] },
      { number: 2, action: 'Zagotuj wodę', duration: '10 min', temperature: '100°C', details: 'Zagotuj wodę aby ją wysterylizować. Gotuj przez minimum 5 minut', warnings: ['Uważaj na oparzenia!'] },
      { number: 3, action: 'Odważ sól', duration: '2 min', details: 'Dokładnie odważ 9 gramów czystego chlorku sodu na wadze precyzyjnej', tips: ['Dla małych ilości: 1 płaska łyżeczka ≈ 5g'] },
      { number: 4, action: 'Rozpuść sól', duration: '3 min', temperature: '60-70°C', details: 'Dodaj sól do ciepłej (nie wrzącej!) wody. Mieszaj do całkowitego rozpuszczenia', tips: ['Mieszaj szklaną bagietką'] },
      { number: 5, action: 'Ostudź roztwór', duration: '30-60 min', temperature: '20-25°C', details: 'Pozostaw do ostygnięcia do temperatury pokojowej. Przykryj aby chronić przed zanieczyszczeniami' },
      { number: 6, action: 'Przechowaj', details: 'Przelej do sterylnej butelki. Oznacz datą produkcji', tips: ['Zużyj w ciągu 24h lub przechowuj w lodówce do 7 dni'] }
    ],
    equipment: ['Garnek ze stali nierdzewnej', 'Waga precyzyjna (0.1g)', 'Miarka 1L', 'Szklana bagietka', 'Sterylna butelka'],
    safetyLevel: 'bezpieczny',
    totalTime: '45-75 minut',
    difficulty: 'łatwy',
    finalProduct: {
      name: 'Sól fizjologiczna 0.9%',
      expectedYield: '1000 ml',
      appearance: 'Bezbarwna, przejrzysta ciecz',
      storage: 'Lodówka, do 7 dni'
    }
  },
  {
    id: 'disinfectant_ethanol',
    name: 'Ethanol Disinfectant 70%',
    namePL: 'Płyn dezynfekujący 70% etanol',
    type: 'solution',
    description: 'Roztwór dezynfekujący na bazie alkoholu etylowego',
    baseScale: '1kg',
    ingredients: [
      { name: 'Spirytus 96%', chemicalName: 'Etanol (C₂H₅OH)', cas: '64-17-5', amount: 730, unit: 'ml', notes: 'Spirytus spożywczy lub techniczny' },
      { name: 'Woda destylowana', chemicalName: 'H₂O', amount: 270, unit: 'ml' },
      { name: 'Gliceryna', chemicalName: 'Glicerol (C₃H₈O₃)', cas: '56-81-5', amount: 15, unit: 'ml', notes: 'Opcjonalnie - nawilża skórę' }
    ],
    steps: [
      { number: 1, action: 'Odmierz spirytus', duration: '2 min', details: 'Odmierz 730 ml spirytusu 96% do czystego pojemnika', warnings: ['Spirytus jest łatwopalny! Pracuj z dala od ognia'] },
      { number: 2, action: 'Dodaj wodę', duration: '1 min', details: 'Powoli dolej 270 ml wody destylowanej. Mieszaj delikatnie', tips: ['Roztwór się lekko nagrzeje - to normalne'] },
      { number: 3, action: 'Dodaj glicerynę', duration: '1 min', details: 'Dodaj 15 ml gliceryny i dokładnie wymieszaj', tips: ['Gliceryna zapobiega wysuszaniu skóry'] },
      { number: 4, action: 'Przelej do butelki', duration: '2 min', details: 'Przelej do butelki z atomizerem. Opisz: "Dezynfekcja 70%"', warnings: ['Oznacz wyraźnie! Trzymaj z dala od dzieci'] }
    ],
    equipment: ['Miarka 1L', 'Pojemnik mieszający', 'Butelka z atomizerem', 'Lejek'],
    safetyLevel: 'ostrożność',
    totalTime: '10 minut',
    difficulty: 'łatwy',
    finalProduct: {
      name: 'Płyn dezynfekujący 70%',
      expectedYield: '~1000 ml',
      appearance: 'Bezbarwna ciecz o zapachu alkoholu',
      storage: 'Temperatura pokojowa, szczelnie zamknięty'
    }
  },

  // ============ KOSMETYKI ============
  {
    id: 'basic_cream',
    name: 'Basic Moisturizing Cream',
    namePL: 'Podstawowy krem nawilżający',
    type: 'cosmetic',
    description: 'Prosty krem nawilżający typu olej w wodzie (O/W)',
    baseScale: '100g',
    ingredients: [
      { name: 'Woda destylowana', chemicalName: 'H₂O', amount: 70, unit: 'g', notes: 'Faza wodna' },
      { name: 'Olej migdałowy', chemicalName: 'Prunus Amygdalus Dulcis Oil', amount: 15, unit: 'g', notes: 'Lub inny olej roślinny' },
      { name: 'Emulgator BTMS', chemicalName: 'Behentrimonium Methosulfate', amount: 5, unit: 'g', notes: 'Emulgator kationowy' },
      { name: 'Gliceryna', chemicalName: 'Glycerin', cas: '56-81-5', amount: 5, unit: 'g', notes: 'Humektant' },
      { name: 'Witamina E', chemicalName: 'Tocopherol', amount: 1, unit: 'g', notes: 'Antyoksydant' },
      { name: 'Konserwant', chemicalName: 'Cosgard/Optiphen', amount: 0.5, unit: 'g', notes: 'Wg zaleceń producenta' },
      { name: 'Olejek eteryczny', amount: 5, unit: 'krople', notes: 'Opcjonalnie - lawenda/róża' }
    ],
    steps: [
      { number: 1, action: 'Przygotuj fazę wodną', duration: '5 min', details: 'W jednym naczyniu żaroodpornym umieść wodę i glicerynę', tips: ['Użyj zlewki laboratoryjnej'] },
      { number: 2, action: 'Przygotuj fazę olejową', duration: '3 min', details: 'W drugim naczyniu umieść olej migdałowy i emulgator BTMS' },
      { number: 3, action: 'Podgrzej obie fazy', duration: '10 min', temperature: '70-75°C', details: 'Podgrzewaj obie fazy w kąpieli wodnej do 70-75°C. Emulgator musi się całkowicie rozpuścić', warnings: ['Nie przegrzewaj!'], tips: ['Użyj termometru'] },
      { number: 4, action: 'Połącz fazy', duration: '2 min', temperature: '70°C', details: 'Wlej fazę wodną do olejowej ciągłym strumieniem, intensywnie mieszając', tips: ['Mieszaj w jednym kierunku'] },
      { number: 5, action: 'Emulguj', duration: '5-10 min', details: 'Mieszaj intensywnie mikserem ręcznym lub blenderem do uzyskania jednolitej emulsji', tips: ['Emulsja powinna być gładka i kremowa'] },
      { number: 6, action: 'Schłodź mieszając', duration: '15 min', temperature: '<40°C', details: 'Kontynuuj mieszanie podczas chłodzenia. Mieszaj co 2-3 minuty' },
      { number: 7, action: 'Dodaj składniki wrażliwe', temperature: '<40°C', details: 'Gdy temperatura spadnie poniżej 40°C, dodaj witaminę E, konserwant i olejek eteryczny', warnings: ['Nie dodawaj do gorącej masy - zniszczysz składniki!'] },
      { number: 8, action: 'Wymieszaj i przelej', duration: '3 min', details: 'Dokładnie wymieszaj i przelej do sterylnego słoiczka', tips: ['Sterylizuj słoiczek alkoholem przed użyciem'] }
    ],
    equipment: ['2 naczynia żaroodporne', 'Kąpiel wodna', 'Termometr', 'Mikser/blender', 'Waga precyzyjna', 'Sterylny słoiczek'],
    safetyLevel: 'bezpieczny',
    totalTime: '45-60 minut',
    difficulty: 'średni',
    finalProduct: {
      name: 'Krem nawilżający',
      expectedYield: '~95g',
      appearance: 'Biały, gładki krem',
      storage: 'Chłodne miejsce, 3 miesiące'
    }
  },

  // ============ SYNTEZA CHEMICZNA ============
  {
    id: 'soap_saponification',
    name: 'Cold Process Soap',
    namePL: 'Mydło metodą na zimno',
    type: 'synthesis',
    description: 'Reakcja zmydlania - synteza mydła z tłuszczów i zasady',
    baseScale: '1kg',
    ingredients: [
      { name: 'Olej kokosowy', chemicalName: 'Triglicerydy kwasów tłuszczowych', amount: 300, unit: 'g', notes: 'Stały w temp. pokojowej' },
      { name: 'Oliwa z oliwek', chemicalName: 'Trioleinian glicerolu', amount: 400, unit: 'g', notes: 'Extra virgin' },
      { name: 'Olej rycynowy', chemicalName: 'Triricynoleinian glicerolu', amount: 50, unit: 'g', notes: 'Daje pianę' },
      { name: 'Wodorotlenek sodu', chemicalName: 'NaOH (soda kaustyczna)', cas: '1310-73-2', amount: 109, unit: 'g', notes: '⚠️ ŻRĄCY! Czystość min. 97%' },
      { name: 'Woda destylowana', chemicalName: 'H₂O', amount: 250, unit: 'g', notes: 'Zimna, do roztworu ługu' }
    ],
    steps: [
      { number: 1, action: 'PRZYGOTUJ STANOWISKO', details: 'Załóż rękawice, okulary ochronne, fartuch. Otwórz okno. Przygotuj ocet do neutralizacji', warnings: ['NaOH jest BARDZO ŻRĄCY!', 'Przy kontakcie ze skórą - natychmiast płucz wodą!', 'Opary są toksyczne - zapewnij wentylację!'] },
      { number: 2, action: 'Przygotuj ług', duration: '10 min', details: 'W żaroodpornym pojemniku (NIE aluminium!) powoli wsypuj NaOH do ZIMNEJ wody. Mieszaj. Uwaga: nagrzewa się do 90°C!', warnings: ['ZAWSZE ług do wody, NIGDY odwrotnie!', 'Nie wdychaj oparów!'], temperature: 'Do 90°C!' },
      { number: 3, action: 'Rozpuść oleje stałe', duration: '10 min', temperature: '40-45°C', details: 'Olej kokosowy roztop w kąpieli wodnej. Dodaj pozostałe oleje. Wymieszaj.' },
      { number: 4, action: 'Wyrównaj temperatury', duration: '20-30 min', temperature: '38-42°C', details: 'Poczekaj aż ług ostygnie do ~40°C a oleje też będą w tej temperaturze', tips: ['Obie fazy powinny mieć podobną temperaturę'] },
      { number: 5, action: 'Połącz składniki', duration: '1 min', details: 'Powoli wlej ług do olejów ciągłym strumieniem, mieszając', warnings: ['Uważaj na rozpryski!'] },
      { number: 6, action: 'Miksuj do śladu', duration: '5-15 min', details: 'Miksuj blenderem zanurzeniowym (przerwy co 30s) aż masa zgęstnieje i na powierzchni widać "ślad"', tips: ['Ślad = masa spływająca z blendera zostawia widoczny wzór'] },
      { number: 7, action: 'Wlej do formy', duration: '5 min', details: 'Wlej masę do formy silikonowej. Wygładź powierzchnię. Owiń folią i kocem', tips: ['Faza żelowa = mydło się nagrzewa - to normalne'] },
      { number: 8, action: 'Dojrzewanie', duration: '24-48h', details: 'Pozostaw w formie na 24-48h. Wyjmij i pokrój na kostki' },
      { number: 9, action: 'Sezonowanie', duration: '4-6 tygodni', details: 'Ułóż kostki na kratce w przewiewnym miejscu. Obracaj co tydzień', tips: ['Mydło musi dojrzeć - pH się obniża, twardnieje'] }
    ],
    equipment: ['Rękawice gumowe', 'Okulary ochronne', 'Fartuch', 'Waga precyzyjna', 'Pojemniki żaroodporne (NIE aluminium!)', 'Blender zanurzeniowy', 'Termometr', 'Forma silikonowa', 'Nóż do mydła'],
    safetyLevel: 'niebezpieczny',
    totalTime: '2-3 godziny + 4-6 tygodni dojrzewania',
    difficulty: 'trudny',
    finalProduct: {
      name: 'Mydło naturalne',
      expectedYield: '~1000g (8-10 kostek)',
      appearance: 'Kremowo-białe kostki',
      storage: 'Suche miejsce, do 2 lat'
    }
  },

  // ============ EKSTRAKCJA ============
  {
    id: 'plant_extract',
    name: 'Herbal Tincture Extraction',
    namePL: 'Nalewka ziołowa - ekstrakcja',
    type: 'extraction',
    description: 'Ekstrakcja składników aktywnych z ziół alkoholem',
    baseScale: '100g',
    ingredients: [
      { name: 'Suszone zioła', amount: 20, unit: 'g', notes: 'Np. rumianek, melisa, lawenda' },
      { name: 'Spirytus 70%', chemicalName: 'Etanol 70% (C₂H₅OH)', amount: 100, unit: 'ml', notes: 'Lub wódka 40%' }
    ],
    steps: [
      { number: 1, action: 'Przygotuj zioła', duration: '5 min', details: 'Pokrusz suszone zioła na drobniejsze kawałki (nie na proszek). Umieść w słoiku' },
      { number: 2, action: 'Zalej alkoholem', duration: '2 min', details: 'Wlej spirytus tak, aby całkowicie przykrył zioła (ok. 2cm powyżej)', tips: ['Stosunek 1:5 (zioła:alkohol)'] },
      { number: 3, action: 'Zamknij i oznacz', details: 'Szczelnie zamknij słoik. Napisz datę i zawartość' },
      { number: 4, action: 'Maceracja', duration: '2-4 tygodnie', temperature: '18-22°C', details: 'Przechowuj w ciemnym miejscu. Potrząsaj codziennie przez pierwsze 2 tygodnie', tips: ['Dłuższa maceracja = mocniejszy ekstrakt'] },
      { number: 5, action: 'Filtracja', duration: '30 min', details: 'Przesącz przez gazę lub filtr kawowy. Odciśnij zioła' },
      { number: 6, action: 'Butelkowanie', duration: '5 min', details: 'Przelej do ciemnej butelki. Oznacz datą i składem', tips: ['Ciemne szkło chroni przed światłem'] }
    ],
    equipment: ['Słoik z zakrętką', 'Gaza/filtr', 'Ciemna butelka', 'Lejek', 'Etykiety'],
    safetyLevel: 'ostrożność',
    totalTime: '2-4 tygodnie',
    difficulty: 'łatwy',
    finalProduct: {
      name: 'Nalewka ziołowa',
      expectedYield: '~80-90 ml',
      appearance: 'Barwna ciecz, zapach ziół',
      storage: 'Ciemne miejsce, do 5 lat'
    }
  },

  // ============ PRODUKTY SPOŻYWCZE ============
  {
    id: 'citric_acid_syrup',
    name: 'Citric Acid Syrup',
    namePL: 'Syrop z kwasem cytrynowym',
    type: 'food',
    description: 'Syrop cukrowy z regulatorem kwasowości',
    baseScale: '1kg',
    ingredients: [
      { name: 'Cukier biały', chemicalName: 'Sacharoza (C₁₂H₂₂O₁₁)', amount: 500, unit: 'g' },
      { name: 'Woda', chemicalName: 'H₂O', amount: 400, unit: 'ml' },
      { name: 'Kwas cytrynowy', chemicalName: 'C₆H₈O₇', cas: '77-92-9', amount: 5, unit: 'g', notes: 'Spożywczy E330' },
      { name: 'Aromat naturalny', amount: 5, unit: 'ml', notes: 'Opcjonalnie - cytryna, pomarańcza' }
    ],
    steps: [
      { number: 1, action: 'Rozpuść cukier', duration: '10 min', temperature: '80-90°C', details: 'W garnku połącz cukier z wodą. Podgrzewaj mieszając aż cukier się rozpuści', tips: ['Nie doprowadzaj do wrzenia!'] },
      { number: 2, action: 'Dodaj kwas cytrynowy', duration: '2 min', details: 'Gdy cukier się rozpuści, dodaj kwas cytrynowy. Mieszaj do rozpuszczenia' },
      { number: 3, action: 'Gotuj krótko', duration: '5 min', temperature: '90-95°C', details: 'Utrzymuj temperaturę przez 5 minut - syrop się zagęści', warnings: ['Nie gotuj zbyt długo - będzie za gęsty'] },
      { number: 4, action: 'Dodaj aromat', temperature: '<60°C', details: 'Zdejmij z ognia, poczekaj aż ostygnie do 60°C, dodaj aromat', tips: ['Aromaty są lotne - nie dodawaj do gorącego'] },
      { number: 5, action: 'Butelkowanie', details: 'Przelej na gorąco do sterylnych butelek. Zakręć' }
    ],
    equipment: ['Garnek ze stali', 'Termometr', 'Sterylne butelki', 'Lejek'],
    safetyLevel: 'bezpieczny',
    totalTime: '30 minut',
    difficulty: 'łatwy',
    finalProduct: {
      name: 'Syrop cukrowy',
      expectedYield: '~800 ml',
      appearance: 'Gęsta, bezbarwna lub lekko żółta ciecz',
      storage: 'Lodówka, do 3 miesięcy'
    }
  },

  // ============ ŚRODKI CZYSTOŚCI ============
  {
    id: 'all_purpose_cleaner',
    name: 'All-Purpose Cleaner',
    namePL: 'Uniwersalny środek czyszczący',
    type: 'cleaning',
    description: 'Ekologiczny płyn do czyszczenia powierzchni',
    baseScale: '1kg',
    ingredients: [
      { name: 'Woda destylowana', chemicalName: 'H₂O', amount: 800, unit: 'ml' },
      { name: 'Ocet spirytusowy 10%', chemicalName: 'Kwas octowy (CH₃COOH)', amount: 150, unit: 'ml', notes: 'Lub ocet jabłkowy' },
      { name: 'Soda oczyszczona', chemicalName: 'Wodorowęglan sodu (NaHCO₃)', cas: '144-55-8', amount: 20, unit: 'g' },
      { name: 'Mydło w płynie', amount: 10, unit: 'ml', notes: 'Neutralne pH' },
      { name: 'Olejek eteryczny', amount: 20, unit: 'krople', notes: 'Cytryna lub mięta - opcjonalnie' }
    ],
    steps: [
      { number: 1, action: 'Rozpuść sodę', duration: '3 min', details: 'W butelce z atomizerem rozpuść sodę w 200 ml ciepłej wody', warnings: ['Soda + ocet pieni się! Nie mieszaj od razu'] },
      { number: 2, action: 'Dodaj resztę wody', duration: '1 min', details: 'Dolej pozostałą wodę (600 ml)' },
      { number: 3, action: 'Dodaj ocet POWOLI', duration: '2 min', details: 'Powoli dolewaj ocet - będzie się lekko pienić. Poczekaj aż reakcja ustanie', tips: ['Nie zamykaj butelki podczas reakcji!'] },
      { number: 4, action: 'Dodaj mydło i olejek', duration: '1 min', details: 'Dodaj mydło w płynie i olejek eteryczny. Delikatnie wymieszaj (nie wstrząsaj!)' },
      { number: 5, action: 'Opisz butelkę', details: 'Oznacz: "Środek czyszczący - DO UŻYTKU DOMOWEGO"' }
    ],
    equipment: ['Butelka z atomizerem 1L', 'Miarka', 'Lejek'],
    safetyLevel: 'bezpieczny',
    totalTime: '10 minut',
    difficulty: 'łatwy',
    finalProduct: {
      name: 'Płyn czyszczący',
      expectedYield: '~980 ml',
      appearance: 'Lekko mętna ciecz',
      storage: 'Temperatura pokojowa, do 6 miesięcy'
    }
  }
];

const REPORT_TYPES: { type: ReportType; name: string; icon: string; color: string }[] = [
  { type: 'solution', name: 'Roztwory', icon: 'fa-flask', color: 'blue' },
  { type: 'synthesis', name: 'Synteza chemiczna', icon: 'fa-atom', color: 'purple' },
  { type: 'extraction', name: 'Ekstrakcja', icon: 'fa-filter', color: 'green' },
  { type: 'cosmetic', name: 'Kosmetyki', icon: 'fa-spray-can-sparkles', color: 'pink' },
  { type: 'food', name: 'Spożywcze', icon: 'fa-utensils', color: 'orange' },
  { type: 'cleaning', name: 'Środki czystości', icon: 'fa-broom', color: 'cyan' },
  { type: 'purification', name: 'Oczyszczanie', icon: 'fa-droplet', color: 'teal' }
];

const SCALES: { scale: Scale; label: string; multiplier: number }[] = [
  { scale: '10g', label: '10 g', multiplier: 0.01 },
  { scale: '100g', label: '100 g', multiplier: 0.1 },
  { scale: '1kg', label: '1 kg', multiplier: 1 },
  { scale: '10kg', label: '10 kg', multiplier: 10 },
  { scale: '100kg', label: '100 kg', multiplier: 100 }
];

export const ProductionReportPanel: React.FC<ProductionReportPanelProps> = ({
  isOpen,
  onClose,
  onSendToChat
}) => {
  const [selectedType, setSelectedType] = useState<ReportType | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ProductionTemplate | null>(null);
  const [selectedScale, setSelectedScale] = useState<Scale>('1kg');
  const [showReport, setShowReport] = useState(false);
  const [customProductName, setCustomProductName] = useState('');

  const filteredTemplates = selectedType 
    ? PRODUCTION_TEMPLATES.filter(t => t.type === selectedType)
    : PRODUCTION_TEMPLATES;

  const getScaleMultiplier = (): number => {
    const scaleInfo = SCALES.find(s => s.scale === selectedScale);
    const baseScaleInfo = SCALES.find(s => s.scale === selectedTemplate?.baseScale);
    if (!scaleInfo || !baseScaleInfo) return 1;
    return scaleInfo.multiplier / baseScaleInfo.multiplier;
  };

  const formatAmount = (amount: number, unit: string): string => {
    const scaled = amount * getScaleMultiplier();
    
    // Konwertuj jednostki dla czytelności
    if (unit === 'g' && scaled >= 1000) {
      return `${(scaled / 1000).toFixed(2)} kg`;
    }
    if (unit === 'ml' && scaled >= 1000) {
      return `${(scaled / 1000).toFixed(2)} L`;
    }
    if (unit === 'g' && scaled < 1) {
      return `${(scaled * 1000).toFixed(0)} mg`;
    }
    if (unit === 'ml' && scaled < 1) {
      return `${(scaled * 1000).toFixed(0)} µl`;
    }
    
    // Formatuj liczby
    if (scaled >= 100) {
      return `${scaled.toFixed(0)} ${unit}`;
    } else if (scaled >= 10) {
      return `${scaled.toFixed(1)} ${unit}`;
    } else {
      return `${scaled.toFixed(2)} ${unit}`;
    }
  };

  const generateAIPrompt = () => {
    if (!selectedTemplate) return;

    const scaleLabel = SCALES.find(s => s.scale === selectedScale)?.label || selectedScale;
    
    const prompt = `Wygeneruj SZCZEGÓŁOWY raport produkcyjny dla:

**Produkt:** ${selectedTemplate.namePL}
**Skala produkcji:** ${scaleLabel}
**Nazwa własna:** ${customProductName || selectedTemplate.namePL}

**Składniki (przeliczone):**
${selectedTemplate.ingredients.map(ing => 
  `- ${ing.name}${ing.chemicalName ? ` (${ing.chemicalName})` : ''}: ${formatAmount(ing.amount, ing.unit)}${ing.notes ? ` [${ing.notes}]` : ''}`
).join('\n')}

**Proces bazowy:**
${selectedTemplate.steps.map(step => 
  `${step.number}. ${step.action}: ${step.details}`
).join('\n')}

Proszę o:
1. BARDZO SZCZEGÓŁOWY opis każdego kroku dla skali ${scaleLabel}
2. Dokładne czasy, temperatury, proporcje
3. Ostrzeżenia bezpieczeństwa
4. Możliwe problemy i jak ich uniknąć
5. Jak sprawdzić czy produkt jest poprawny
6. Porady praktyczne dla tej skali produkcji

Pisz PROSTYM, ZROZUMIAŁYM językiem - jak dla osoby bez wykształcenia chemicznego.
Używaj nazw potocznych produktów (np. "ocet" zamiast "kwas octowy") ale podawaj też nazwy chemiczne.`;

    onSendToChat(prompt);
    onClose();
  };

  // ========================
  // EKSPORT DO PDF
  // ========================
  const exportToPDF = () => {
    if (!selectedTemplate) return;

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let y = margin;
    const lineHeight = 6;

    // Helper functions
    const addNewPageIfNeeded = (requiredSpace: number) => {
      if (y + requiredSpace > pageHeight - margin) {
        pdf.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    const addText = (text: string, x: number, fontSize: number, style: 'normal' | 'bold' = 'normal', color: [number, number, number] = [0, 0, 0]) => {
      pdf.setFontSize(fontSize);
      pdf.setFont('helvetica', style);
      pdf.setTextColor(color[0], color[1], color[2]);
      const lines = pdf.splitTextToSize(text, pageWidth - margin * 2 - (x - margin));
      lines.forEach((line: string) => {
        addNewPageIfNeeded(lineHeight);
        pdf.text(line, x, y);
        y += lineHeight;
      });
    };

    const addSeparator = () => {
      addNewPageIfNeeded(10);
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 5;
    };

    // === NAGŁÓWEK ===
    pdf.setFillColor(16, 185, 129); // emerald-500
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    pdf.setFontSize(22);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.text('RAPORT PRODUKCYJNY', pageWidth / 2, 18, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('ChemLab AI Studio', pageWidth / 2, 28, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.text(`Data: ${new Date().toLocaleDateString('pl-PL')}`, pageWidth / 2, 36, { align: 'center' });

    y = 50;

    // === INFORMACJE O PRODUKCIE ===
    addText(customProductName || selectedTemplate.namePL, margin, 18, 'bold', [31, 41, 55]);
    addText(selectedTemplate.name, margin, 10, 'normal', [100, 116, 139]);
    y += 3;
    addText(selectedTemplate.description, margin, 10, 'normal', [71, 85, 105]);
    y += 5;

    // Metadane w ramce
    const scaleLabel = SCALES.find(s => s.scale === selectedScale)?.label || selectedScale;
    pdf.setFillColor(240, 253, 244);
    pdf.roundedRect(margin, y, pageWidth - margin * 2, 25, 3, 3, 'F');
    y += 8;
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(22, 101, 52);
    pdf.text(`Skala: ${scaleLabel}`, margin + 5, y);
    pdf.text(`Czas: ${selectedTemplate.totalTime}`, margin + 50, y);
    pdf.text(`Trudnosc: ${selectedTemplate.difficulty}`, margin + 100, y);
    pdf.text(`Bezpieczenstwo: ${selectedTemplate.safetyLevel}`, margin + 150, y);
    y += 22;

    addSeparator();

    // === SKŁADNIKI ===
    addText('SKLADNIKI', margin, 14, 'bold', [31, 41, 55]);
    y += 3;

    // Nagłówek tabeli
    pdf.setFillColor(248, 250, 252);
    pdf.rect(margin, y, pageWidth - margin * 2, 8, 'F');
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    y += 5;
    pdf.text('Nazwa', margin + 2, y);
    pdf.text('Nazwa chemiczna', margin + 45, y);
    pdf.text('Ilosc', margin + 110, y);
    pdf.text('Uwagi', margin + 140, y);
    y += 5;

    // Wiersze tabeli
    selectedTemplate.ingredients.forEach((ing, index) => {
      addNewPageIfNeeded(10);
      
      if (index % 2 === 0) {
        pdf.setFillColor(255, 255, 255);
      } else {
        pdf.setFillColor(249, 250, 251);
      }
      pdf.rect(margin, y - 3, pageWidth - margin * 2, 8, 'F');
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(31, 41, 55);
      pdf.text(ing.name.substring(0, 22), margin + 2, y);
      
      pdf.setTextColor(100, 116, 139);
      pdf.text((ing.chemicalName || '-').substring(0, 32), margin + 45, y);
      
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(16, 185, 129);
      pdf.text(formatAmount(ing.amount, ing.unit), margin + 110, y);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 116, 139);
      pdf.text((ing.notes || '-').substring(0, 25), margin + 140, y);
      
      y += 8;
    });

    y += 5;
    addSeparator();

    // === WYPOSAŻENIE ===
    addText('WYPOSAZENIE', margin, 14, 'bold', [31, 41, 55]);
    y += 3;
    
    const equipmentText = selectedTemplate.equipment.join(' • ');
    addText(equipmentText, margin, 10, 'normal', [71, 85, 105]);
    y += 5;

    addSeparator();

    // === KROKI ===
    addText('PROCES KROK PO KROKU', margin, 14, 'bold', [31, 41, 55]);
    y += 5;

    selectedTemplate.steps.forEach(step => {
      addNewPageIfNeeded(30);
      
      // Numer kroku
      pdf.setFillColor(16, 185, 129);
      pdf.circle(margin + 5, y + 2, 4, 'F');
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(255, 255, 255);
      pdf.text(step.number.toString(), margin + 5, y + 3, { align: 'center' });
      
      // Tytuł akcji
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(step.action, margin + 12, y + 3);
      
      // Parametry (czas, temperatura)
      let paramX = margin + 12 + pdf.getTextWidth(step.action) + 5;
      if (step.duration) {
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(59, 130, 246);
        pdf.text(`[${step.duration}]`, paramX, y + 3);
        paramX += pdf.getTextWidth(`[${step.duration}]`) + 3;
      }
      if (step.temperature) {
        pdf.setTextColor(249, 115, 22);
        pdf.text(`[${step.temperature}]`, paramX, y + 3);
      }
      
      y += 8;
      
      // Szczegóły
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(71, 85, 105);
      const detailLines = pdf.splitTextToSize(step.details, pageWidth - margin * 2 - 15);
      detailLines.forEach((line: string) => {
        addNewPageIfNeeded(6);
        pdf.text(line, margin + 12, y);
        y += 5;
      });
      
      // Ostrzeżenia
      if (step.warnings && step.warnings.length > 0) {
        step.warnings.forEach(w => {
          addNewPageIfNeeded(6);
          pdf.setTextColor(220, 38, 38);
          pdf.setFont('helvetica', 'bold');
          pdf.text('! ' + w, margin + 12, y);
          y += 5;
        });
      }
      
      // Wskazówki
      if (step.tips && step.tips.length > 0) {
        step.tips.forEach(t => {
          addNewPageIfNeeded(6);
          pdf.setTextColor(16, 185, 129);
          pdf.setFont('helvetica', 'normal');
          pdf.text('* ' + t, margin + 12, y);
          y += 5;
        });
      }
      
      y += 5;
    });

    addSeparator();

    // === PRODUKT KOŃCOWY ===
    addNewPageIfNeeded(40);
    
    pdf.setFillColor(240, 253, 244);
    pdf.roundedRect(margin, y, pageWidth - margin * 2, 35, 3, 3, 'F');
    y += 8;
    
    addText('PRODUKT KONCOWY', margin + 5, 12, 'bold', [22, 101, 52]);
    y += 3;
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(31, 41, 55);
    pdf.text(`Oczekiwana wydajnosc: ${selectedTemplate.finalProduct.expectedYield}`, margin + 5, y);
    y += 5;
    pdf.text(`Wyglad: ${selectedTemplate.finalProduct.appearance}`, margin + 5, y);
    y += 5;
    pdf.text(`Przechowywanie: ${selectedTemplate.finalProduct.storage}`, margin + 5, y);

    // === STOPKA ===
    const totalPages = pdf.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(156, 163, 175);
      pdf.text(
        `Strona ${i} z ${totalPages} | Wygenerowano przez ChemLab AI Studio | ${new Date().toLocaleString('pl-PL')}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }

    // Zapisz PDF
    const fileName = `${(customProductName || selectedTemplate.namePL).replace(/\s+/g, '_')}_${selectedScale}.pdf`;
    pdf.save(fileName);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-[1100px] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-industry text-2xl"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold">Generator Raportów Produkcyjnych</h2>
                <p className="text-emerald-100 text-sm">Szczegółowe przepisy z dokładnymi proporcjami</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white p-2" title="Zamknij" aria-label="Zamknij">
              <i className="fa-solid fa-times text-2xl"></i>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left sidebar - categories */}
          <div className="w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">
            <h3 className="text-sm font-bold text-slate-500 uppercase mb-3">Kategorie</h3>
            <div className="space-y-2">
              <button
                onClick={() => { setSelectedType(null); setSelectedTemplate(null); setShowReport(false); }}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center gap-2 transition-all ${
                  !selectedType ? 'bg-emerald-100 text-emerald-800' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <i className="fa-solid fa-list w-5"></i>
                Wszystkie ({PRODUCTION_TEMPLATES.length})
              </button>
              {REPORT_TYPES.map(rt => (
                <button
                  key={rt.type}
                  onClick={() => { setSelectedType(rt.type); setSelectedTemplate(null); setShowReport(false); }}
                  className={`w-full px-3 py-2 rounded-lg text-left flex items-center gap-2 transition-all ${
                    selectedType === rt.type ? `bg-${rt.color}-100 text-${rt.color}-800` : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  <i className={`fa-solid ${rt.icon} w-5`}></i>
                  {rt.name}
                  <span className="ml-auto text-xs bg-slate-200 px-1.5 py-0.5 rounded">
                    {PRODUCTION_TEMPLATES.filter(t => t.type === rt.type).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Scale selector */}
            <div className="mt-6 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold text-slate-500 uppercase mb-3">Skala produkcji</h3>
              <div className="space-y-1">
                {SCALES.map(s => (
                  <button
                    key={s.scale}
                    onClick={() => setSelectedScale(s.scale)}
                    className={`w-full px-3 py-2 rounded-lg text-left text-sm transition-all ${
                      selectedScale === s.scale 
                        ? 'bg-amber-100 text-amber-800 font-bold' 
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <i className={`fa-solid fa-${s.multiplier < 1 ? 'cube' : s.multiplier < 10 ? 'cubes' : 'boxes-stacked'} mr-2`}></i>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 overflow-y-auto">
            {!selectedTemplate ? (
              // Template list
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  {selectedType ? REPORT_TYPES.find(r => r.type === selectedType)?.name : 'Wszystkie szablony'}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {filteredTemplates.map(template => (
                    <div
                      key={template.id}
                      onClick={() => { setSelectedTemplate(template); setShowReport(false); }}
                      className="p-4 bg-white border border-slate-200 rounded-xl hover:border-emerald-400 hover:shadow-lg cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-slate-800">{template.namePL}</h4>
                          <p className="text-xs text-slate-500 italic">{template.name}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          template.difficulty === 'łatwy' ? 'bg-green-100 text-green-700' :
                          template.difficulty === 'średni' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {template.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">{template.description}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
                        <span><i className="fa-solid fa-clock mr-1"></i>{template.totalTime}</span>
                        <span><i className="fa-solid fa-list-ol mr-1"></i>{template.steps.length} kroków</span>
                        <span className={`${
                          template.safetyLevel === 'bezpieczny' ? 'text-green-600' :
                          template.safetyLevel === 'ostrożność' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          <i className={`fa-solid fa-${template.safetyLevel === 'bezpieczny' ? 'check-circle' : 'exclamation-triangle'} mr-1`}></i>
                          {template.safetyLevel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : showReport ? (
              // Full report view
              <div className="p-6">
                <button
                  onClick={() => setShowReport(false)}
                  className="text-slate-500 hover:text-slate-700 mb-4"
                >
                  <i className="fa-solid fa-arrow-left mr-2"></i>Wróć
                </button>
                
                {/* Report header */}
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 mb-6 border border-emerald-200">
                  <h2 className="text-2xl font-bold text-slate-800">{customProductName || selectedTemplate.namePL}</h2>
                  <p className="text-slate-600 mt-1">{selectedTemplate.description}</p>
                  <div className="flex items-center gap-4 mt-4">
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-lg font-bold">
                      <i className="fa-solid fa-scale-balanced mr-2"></i>
                      Skala: {SCALES.find(s => s.scale === selectedScale)?.label}
                    </span>
                    <span className={`px-3 py-1 rounded-lg font-bold ${
                      selectedTemplate.safetyLevel === 'bezpieczny' ? 'bg-green-100 text-green-800' :
                      selectedTemplate.safetyLevel === 'ostrożność' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      <i className="fa-solid fa-shield mr-2"></i>
                      {selectedTemplate.safetyLevel.toUpperCase()}
                    </span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg">
                      <i className="fa-solid fa-clock mr-2"></i>
                      {selectedTemplate.totalTime}
                    </span>
                  </div>
                </div>

                {/* Ingredients table */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <i className="fa-solid fa-list-check text-emerald-600 mr-2"></i>
                    Lista składników
                  </h3>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-sm text-slate-500">
                        <th className="pb-2">Nazwa produktu</th>
                        <th className="pb-2">Nazwa chemiczna</th>
                        <th className="pb-2 text-right">Ilość</th>
                        <th className="pb-2">Uwagi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTemplate.ingredients.map((ing, i) => (
                        <tr key={i} className="border-b border-slate-100">
                          <td className="py-3 font-medium text-slate-800">{ing.name}</td>
                          <td className="py-3 text-slate-600 text-sm">
                            {ing.chemicalName || '-'}
                            {ing.cas && <span className="text-xs text-slate-400 ml-1">[CAS: {ing.cas}]</span>}
                          </td>
                          <td className="py-3 text-right font-bold text-emerald-700 font-mono">
                            {formatAmount(ing.amount, ing.unit)}
                          </td>
                          <td className="py-3 text-sm text-slate-500">{ing.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Equipment */}
                <div className="bg-slate-50 rounded-xl p-4 mb-6">
                  <h3 className="font-bold text-slate-800 mb-3">
                    <i className="fa-solid fa-toolbox text-slate-600 mr-2"></i>
                    Potrzebne wyposażenie
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.equipment.map((eq, i) => (
                      <span key={i} className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-sm">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Steps */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">
                    <i className="fa-solid fa-shoe-prints text-emerald-600 mr-2"></i>
                    Proces krok po kroku
                  </h3>
                  <div className="space-y-4">
                    {selectedTemplate.steps.map(step => (
                      <div key={step.number} className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                        <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                          {step.number}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-bold text-slate-800">{step.action}</h4>
                            {step.duration && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                <i className="fa-solid fa-clock mr-1"></i>{step.duration}
                              </span>
                            )}
                            {step.temperature && (
                              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                                <i className="fa-solid fa-temperature-high mr-1"></i>{step.temperature}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-700">{step.details}</p>
                          {step.warnings && step.warnings.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {step.warnings.map((w, i) => (
                                <p key={i} className="text-red-600 text-sm">
                                  <i className="fa-solid fa-exclamation-triangle mr-1"></i>{w}
                                </p>
                              ))}
                            </div>
                          )}
                          {step.tips && step.tips.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {step.tips.map((t, i) => (
                                <p key={i} className="text-emerald-600 text-sm">
                                  <i className="fa-solid fa-lightbulb mr-1"></i>{t}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Final product */}
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                  <h3 className="font-bold text-emerald-800 mb-3">
                    <i className="fa-solid fa-box-check mr-2"></i>
                    Produkt końcowy
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500">Oczekiwana wydajność:</span>
                      <p className="font-bold text-slate-800">{selectedTemplate.finalProduct.expectedYield}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Wygląd:</span>
                      <p className="font-bold text-slate-800">{selectedTemplate.finalProduct.appearance}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Przechowywanie:</span>
                      <p className="font-bold text-slate-800">{selectedTemplate.finalProduct.storage}</p>
                    </div>
                  </div>
                </div>

                {/* Przyciski eksportu */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={exportToPDF}
                    className="flex-1 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-file-pdf"></i>
                    Eksportuj do PDF
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-3 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-print"></i>
                    Drukuj
                  </button>
                </div>
              </div>
            ) : (
              // Template detail / configure
              <div className="p-6">
                <button
                  onClick={() => setSelectedTemplate(null)}
                  className="text-slate-500 hover:text-slate-700 mb-4"
                >
                  <i className="fa-solid fa-arrow-left mr-2"></i>Wróć do listy
                </button>

                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 mb-6 border border-emerald-200">
                  <h2 className="text-2xl font-bold text-slate-800">{selectedTemplate.namePL}</h2>
                  <p className="text-slate-500 italic">{selectedTemplate.name}</p>
                  <p className="text-slate-600 mt-2">{selectedTemplate.description}</p>
                </div>

                {/* Custom name */}
                <div className="mb-6">
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Nazwa własna produktu (opcjonalnie)
                  </label>
                  <input
                    type="text"
                    value={customProductName}
                    onChange={(e) => setCustomProductName(e.target.value)}
                    placeholder={selectedTemplate.namePL}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                {/* Quick info */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-slate-50 rounded-xl p-4 text-center">
                    <i className="fa-solid fa-clock text-2xl text-blue-500 mb-2"></i>
                    <p className="text-sm text-slate-500">Czas</p>
                    <p className="font-bold text-slate-800">{selectedTemplate.totalTime}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 text-center">
                    <i className="fa-solid fa-gauge text-2xl text-amber-500 mb-2"></i>
                    <p className="text-sm text-slate-500">Trudność</p>
                    <p className="font-bold text-slate-800">{selectedTemplate.difficulty}</p>
                  </div>
                  <div className={`rounded-xl p-4 text-center ${
                    selectedTemplate.safetyLevel === 'bezpieczny' ? 'bg-green-50' :
                    selectedTemplate.safetyLevel === 'ostrożność' ? 'bg-yellow-50' : 'bg-red-50'
                  }`}>
                    <i className={`fa-solid fa-shield text-2xl mb-2 ${
                      selectedTemplate.safetyLevel === 'bezpieczny' ? 'text-green-500' :
                      selectedTemplate.safetyLevel === 'ostrożność' ? 'text-yellow-500' : 'text-red-500'
                    }`}></i>
                    <p className="text-sm text-slate-500">Bezpieczeństwo</p>
                    <p className="font-bold">{selectedTemplate.safetyLevel}</p>
                  </div>
                </div>

                {/* Ingredients preview */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
                  <h3 className="font-bold text-slate-800 mb-3">
                    Składniki (skala: {SCALES.find(s => s.scale === selectedScale)?.label})
                  </h3>
                  <div className="space-y-2">
                    {selectedTemplate.ingredients.map((ing, i) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-700">{ing.name}</span>
                        <span className="font-mono font-bold text-emerald-700">{formatAmount(ing.amount, ing.unit)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowReport(true)}
                    className="flex-1 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold hover:opacity-90 transition-all"
                  >
                    <i className="fa-solid fa-file-alt mr-2"></i>
                    Zobacz pełny raport
                  </button>
                  <button
                    onClick={generateAIPrompt}
                    className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:opacity-90 transition-all"
                  >
                    <i className="fa-solid fa-robot mr-2"></i>
                    Zapytaj AI o szczegóły
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
