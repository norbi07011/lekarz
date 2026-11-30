/**
 * ToolsPanel - Panel narzędzi laboratoryjnych po prawej stronie
 * Zastępuje stary BookPreview - zawiera wszystkie narzędzia w jednym miejscu
 * Rozszerzony o kalkulator stechiometryczny i bilansowanie równań
 */

import React, { useState } from 'react';
import { ResearchJournal } from '../types';

interface ToolsPanelProps {
  journal: ResearchJournal;
  onUpdateJournal: (journal: ResearchJournal) => void;
  onSendToChat: (message: string) => void;
  onOpenCrystallization?: () => void;  // 🆕 Otwórz panel krystalizacji
}

type ActiveTool = 'home' | 'calculator' | 'stoichiometry' | 'balancer' | 'converter' | 'periodic' | 'journal' | 'safety' | 'formulas';

// Przeliczniki jednostek
const UNIT_CONVERSIONS = {
  mass: {
    name: 'Masa',
    units: ['g', 'kg', 'mg', 'µg', 'oz', 'lb'],
    toBase: { g: 1, kg: 1000, mg: 0.001, 'µg': 0.000001, oz: 28.3495, lb: 453.592 }
  },
  volume: {
    name: 'Objętość',
    units: ['mL', 'L', 'µL', 'cm³', 'dm³', 'm³'],
    toBase: { mL: 1, L: 1000, 'µL': 0.001, 'cm³': 1, 'dm³': 1000, 'm³': 1000000 }
  },
  concentration: {
    name: 'Stężenie',
    units: ['M', 'mM', 'µM', 'nM', '%', 'ppm'],
    toBase: { M: 1, mM: 0.001, 'µM': 0.000001, nM: 0.000000001, '%': 0.01, ppm: 0.000001 }
  },
  temperature: {
    name: 'Temperatura',
    units: ['°C', '°F', 'K'],
    convert: (val: number, from: string, to: string) => {
      // Najpierw do Celsjusza
      let celsius = val;
      if (from === '°F') celsius = (val - 32) * 5/9;
      if (from === 'K') celsius = val - 273.15;
      // Potem do docelowej
      if (to === '°C') return celsius;
      if (to === '°F') return celsius * 9/5 + 32;
      if (to === 'K') return celsius + 273.15;
      return val;
    }
  }
};

// Wzory chemiczne
const CHEMISTRY_FORMULAS = [
  { name: 'Stężenie molowe', formula: 'c = n/V', description: 'c - stężenie [mol/L], n - liczba moli, V - objętość [L]' },
  { name: 'Masa molowa', formula: 'M = m/n', description: 'M - masa molowa [g/mol], m - masa [g], n - liczba moli' },
  { name: 'Gęstość', formula: 'ρ = m/V', description: 'ρ - gęstość [g/mL], m - masa [g], V - objętość [mL]' },
  { name: 'Równanie Arrheniusa', formula: 'k = A·e^(-Ea/RT)', description: 'k - stała szybkości, Ea - energia aktywacji' },
  { name: 'pH', formula: 'pH = -log[H⁺]', description: 'Ujemny logarytm stężenia jonów wodorowych' },
  { name: 'pOH', formula: 'pOH = -log[OH⁻]', description: 'pH + pOH = 14 (w 25°C)' },
  { name: 'Rozcieńczanie', formula: 'C₁V₁ = C₂V₂', description: 'Stężenie × objętość przed = po rozcieńczeniu' },
  { name: 'Prawo Beera', formula: 'A = ε·c·l', description: 'A - absorbancja, ε - współczynnik, c - stężenie, l - droga' },
  { name: 'Równanie Nernsta', formula: 'E = E° - (RT/nF)·ln(Q)', description: 'Potencjał elektrody w warunkach niestandardowych' },
  { name: 'Wydajność', formula: 'η = (m_rzecz/m_teor)·100%', description: 'Stosunek produktu otrzymanego do teoretycznego' },
];

// Kody GHS
const GHS_CODES = [
  { code: 'GHS01', name: 'Wybuchowe', icon: '💥', color: 'red' },
  { code: 'GHS02', name: 'Łatwopalne', icon: '🔥', color: 'red' },
  { code: 'GHS03', name: 'Utleniające', icon: '⭕', color: 'yellow' },
  { code: 'GHS04', name: 'Gazy pod ciśnieniem', icon: '🔵', color: 'blue' },
  { code: 'GHS05', name: 'Żrące', icon: '⚗️', color: 'red' },
  { code: 'GHS06', name: 'Toksyczne', icon: '☠️', color: 'red' },
  { code: 'GHS07', name: 'Drażniące', icon: '⚠️', color: 'yellow' },
  { code: 'GHS08', name: 'Zagrożenie dla zdrowia', icon: '🫁', color: 'red' },
  { code: 'GHS09', name: 'Niebezpieczne dla środowiska', icon: '🌿', color: 'green' },
];

// Masy atomowe pierwiastków
const ATOMIC_MASSES: Record<string, number> = {
  H: 1.008, He: 4.003, Li: 6.941, Be: 9.012, B: 10.81, C: 12.01, N: 14.01, O: 16.00,
  F: 19.00, Ne: 20.18, Na: 22.99, Mg: 24.31, Al: 26.98, Si: 28.09, P: 30.97, S: 32.07,
  Cl: 35.45, Ar: 39.95, K: 39.10, Ca: 40.08, Sc: 44.96, Ti: 47.87, V: 50.94, Cr: 52.00,
  Mn: 54.94, Fe: 55.85, Co: 58.93, Ni: 58.69, Cu: 63.55, Zn: 65.38, Ga: 69.72, Ge: 72.63,
  As: 74.92, Se: 78.97, Br: 79.90, Kr: 83.80, Rb: 85.47, Sr: 87.62, Y: 88.91, Zr: 91.22,
  Nb: 92.91, Mo: 95.95, Ru: 101.1, Rh: 102.9, Pd: 106.4, Ag: 107.9, Cd: 112.4, In: 114.8,
  Sn: 118.7, Sb: 121.8, Te: 127.6, I: 126.9, Xe: 131.3, Cs: 132.9, Ba: 137.3, La: 138.9,
  Ce: 140.1, Pr: 140.9, Nd: 144.2, Sm: 150.4, Eu: 152.0, Gd: 157.3, Tb: 158.9, Dy: 162.5,
  Ho: 164.9, Er: 167.3, Tm: 168.9, Yb: 173.0, Lu: 175.0, Hf: 178.5, Ta: 180.9, W: 183.8,
  Re: 186.2, Os: 190.2, Ir: 192.2, Pt: 195.1, Au: 197.0, Hg: 200.6, Tl: 204.4, Pb: 207.2,
  Bi: 209.0, Po: 209, At: 210, Rn: 222, Fr: 223, Ra: 226, Ac: 227, Th: 232.0, Pa: 231.0,
  U: 238.0, Np: 237, Pu: 244
};

// Popularne związki z ich masami molowymi
const COMMON_COMPOUNDS = [
  { formula: 'H2O', name: 'Woda', molarMass: 18.015 },
  { formula: 'NaCl', name: 'Chlorek sodu', molarMass: 58.44 },
  { formula: 'H2SO4', name: 'Kwas siarkowy', molarMass: 98.079 },
  { formula: 'HCl', name: 'Kwas solny', molarMass: 36.46 },
  { formula: 'NaOH', name: 'Wodorotlenek sodu', molarMass: 40.00 },
  { formula: 'CO2', name: 'Dwutlenek węgla', molarMass: 44.01 },
  { formula: 'CaCO3', name: 'Węglan wapnia', molarMass: 100.09 },
  { formula: 'NH3', name: 'Amoniak', molarMass: 17.03 },
  { formula: 'C6H12O6', name: 'Glukoza', molarMass: 180.16 },
  { formula: 'C2H5OH', name: 'Etanol', molarMass: 46.07 },
  { formula: 'CH3COOH', name: 'Kwas octowy', molarMass: 60.05 },
  { formula: 'KMnO4', name: 'Nadmanganian potasu', molarMass: 158.03 },
];

// Popularne reakcje do bilansowania
const SAMPLE_REACTIONS = [
  { unbalanced: 'H2 + O2 -> H2O', name: 'Spalanie wodoru' },
  { unbalanced: 'Fe + O2 -> Fe2O3', name: 'Rdza (utlenianie żelaza)' },
  { unbalanced: 'N2 + H2 -> NH3', name: 'Synteza amoniaku (Haber)' },
  { unbalanced: 'CH4 + O2 -> CO2 + H2O', name: 'Spalanie metanu' },
  { unbalanced: 'C2H5OH + O2 -> CO2 + H2O', name: 'Spalanie etanolu' },
  { unbalanced: 'HCl + NaOH -> NaCl + H2O', name: 'Neutralizacja' },
  { unbalanced: 'Ca + H2O -> Ca(OH)2 + H2', name: 'Reakcja wapnia z wodą' },
  { unbalanced: 'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', name: 'Utlenianie HCl' },
];

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  journal,
  onUpdateJournal,
  onSendToChat,
  onOpenCrystallization
}) => {
  const [activeTool, setActiveTool] = useState<ActiveTool>('home');
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Calculator states
  const [calcMass, setCalcMass] = useState('');
  const [calcMolarMass, setCalcMolarMass] = useState('');
  const [calcMoles, setCalcMoles] = useState('');
  const [calcVolume, setCalcVolume] = useState('');
  const [calcConcentration, setCalcConcentration] = useState('');
  
  // Converter states
  const [converterValue, setConverterValue] = useState('');
  const [converterType, setConverterType] = useState<'mass' | 'volume' | 'concentration' | 'temperature'>('mass');
  const [converterFrom, setConverterFrom] = useState('g');
  const [converterTo, setConverterTo] = useState('kg');

  // Stoichiometry states
  const [stoichReactant, setStoichReactant] = useState('');
  const [stoichProduct, setStoichProduct] = useState('');
  const [stoichReactantMass, setStoichReactantMass] = useState('');
  const [stoichReactantCoeff, setStoichReactantCoeff] = useState('1');
  const [stoichProductCoeff, setStoichProductCoeff] = useState('1');
  const [stoichResult, setStoichResult] = useState<{productMass: number; reactantMoles: number; productMoles: number} | null>(null);

  // Balancer states
  const [balancerEquation, setBalancerEquation] = useState('');
  const [balancedResult, setBalancedResult] = useState<string | null>(null);
  const [balancerError, setBalancerError] = useState<string | null>(null);

  // Kalkulacja moli
  const calculateMoles = () => {
    const mass = parseFloat(calcMass);
    const molarMass = parseFloat(calcMolarMass);
    if (!isNaN(mass) && !isNaN(molarMass) && molarMass > 0) {
      setCalcMoles((mass / molarMass).toFixed(6));
    }
  };

  // Kalkulacja stężenia
  const calculateConcentration = () => {
    const moles = parseFloat(calcMoles);
    const volume = parseFloat(calcVolume);
    if (!isNaN(moles) && !isNaN(volume) && volume > 0) {
      setCalcConcentration((moles / (volume / 1000)).toFixed(6)); // volume w mL -> L
    }
  };

  // Konwersja jednostek
  const convertUnit = (): string => {
    const value = parseFloat(converterValue);
    if (isNaN(value)) return '-';
    
    const conv = UNIT_CONVERSIONS[converterType];
    if (converterType === 'temperature' && conv.convert) {
      return conv.convert(value, converterFrom, converterTo).toFixed(4);
    }
    
    if (conv.toBase) {
      const baseValue = value * (conv.toBase as any)[converterFrom];
      return (baseValue / (conv.toBase as any)[converterTo]).toFixed(6);
    }
    return '-';
  };

  // Oblicz masę molową ze wzoru
  const calculateMolarMass = (formula: string): number | null => {
    try {
      // Sprawdź czy to znany związek
      const known = COMMON_COMPOUNDS.find(c => c.formula === formula);
      if (known) return known.molarMass;

      // Parsuj wzór chemiczny
      let totalMass = 0;
      const regex = /([A-Z][a-z]?)(\d*)/g;
      let match;
      
      // Obsługa nawiasów - uproszczona wersja
      let cleanFormula = formula.replace(/\(([^)]+)\)(\d+)/g, (_, group, mult) => {
        return group.repeat(parseInt(mult));
      });

      while ((match = regex.exec(cleanFormula)) !== null) {
        const element = match[1];
        const count = match[2] ? parseInt(match[2]) : 1;
        
        if (ATOMIC_MASSES[element]) {
          totalMass += ATOMIC_MASSES[element] * count;
        } else {
          return null; // Nieznany pierwiastek
        }
      }
      
      return totalMass > 0 ? totalMass : null;
    } catch {
      return null;
    }
  };

  // Kalkulator stechiometryczny
  const calculateStoichiometry = () => {
    const reactantMM = calculateMolarMass(stoichReactant);
    const productMM = calculateMolarMass(stoichProduct);
    const mass = parseFloat(stoichReactantMass);
    const reactantCoeff = parseFloat(stoichReactantCoeff) || 1;
    const productCoeff = parseFloat(stoichProductCoeff) || 1;

    if (!reactantMM || !productMM || isNaN(mass)) {
      setStoichResult(null);
      return;
    }

    // Obliczenia stechiometryczne
    // n(reagent) = m / M
    const reactantMoles = mass / reactantMM;
    // n(produkt) = n(reagent) * (współczynnik produktu / współczynnik reagenta)
    const productMoles = reactantMoles * (productCoeff / reactantCoeff);
    // m(produkt) = n(produkt) * M(produkt)
    const productMass = productMoles * productMM;

    setStoichResult({ productMass, reactantMoles, productMoles });
  };

  // =====================
  // BILANSOWANIE RÓWNAŃ
  // =====================
  const parseCompound = (compound: string): Record<string, number> => {
    const elements: Record<string, number> = {};
    
    // Obsługa nawiasów - rozwiń je
    let expandedCompound = compound;
    const parenRegex = /\(([^)]+)\)(\d+)/g;
    let parenMatch;
    while ((parenMatch = parenRegex.exec(compound)) !== null) {
      const group = parenMatch[1];
      const mult = parseInt(parenMatch[2]);
      const expanded = group.replace(/([A-Z][a-z]?)(\d*)/g, (_, el, num) => {
        const n = num ? parseInt(num) * mult : mult;
        return el + n;
      });
      expandedCompound = expandedCompound.replace(parenMatch[0], expanded);
    }

    const regex = /([A-Z][a-z]?)(\d*)/g;
    let match;
    while ((match = regex.exec(expandedCompound)) !== null) {
      const element = match[1];
      const count = match[2] ? parseInt(match[2]) : 1;
      if (element) {
        elements[element] = (elements[element] || 0) + count;
      }
    }
    return elements;
  };

  const balanceEquation = () => {
    setBalancerError(null);
    setBalancedResult(null);

    try {
      // Parse equation: "A + B -> C + D" lub "A + B = C + D"
      const sides = balancerEquation.split(/->|=|→/);
      if (sides.length !== 2) {
        setBalancerError('Użyj formatu: reagenty -> produkty (np. H2 + O2 -> H2O)');
        return;
      }

      const reactants = sides[0].split('+').map(s => s.trim()).filter(s => s);
      const products = sides[1].split('+').map(s => s.trim()).filter(s => s);
      
      if (reactants.length === 0 || products.length === 0) {
        setBalancerError('Podaj przynajmniej jeden reagent i jeden produkt');
        return;
      }

      const allCompounds = [...reactants, ...products];
      const numCompounds = allCompounds.length;

      // Zbierz wszystkie elementy
      const allElements = new Set<string>();
      allCompounds.forEach(compound => {
        const elements = parseCompound(compound);
        Object.keys(elements).forEach(el => allElements.add(el));
      });
      const elementList = Array.from(allElements);
      const numElements = elementList.length;

      // Buduj macierz (metoda algebraiczna uproszczona)
      // Dla prostych równań używamy brute-force z małymi współczynnikami
      const maxCoeff = 10;
      
      const tryCoefficients = (coeffs: number[]): boolean => {
        const balance: Record<string, number> = {};
        elementList.forEach(el => balance[el] = 0);

        // Dodaj reagenty (ujemne)
        reactants.forEach((compound, i) => {
          const elements = parseCompound(compound);
          Object.entries(elements).forEach(([el, count]) => {
            balance[el] -= count * coeffs[i];
          });
        });

        // Dodaj produkty (dodatnie)
        products.forEach((compound, i) => {
          const elements = parseCompound(compound);
          Object.entries(elements).forEach(([el, count]) => {
            balance[el] += count * coeffs[reactants.length + i];
          });
        });

        // Sprawdź czy wszystkie elementy są zbilansowane
        return Object.values(balance).every(v => v === 0);
      };

      // Brute force dla małych równań
      const generateCombinations = (depth: number, current: number[]): number[] | null => {
        if (depth === numCompounds) {
          if (current.every(c => c > 0) && tryCoefficients(current)) {
            return current;
          }
          return null;
        }

        for (let c = 1; c <= maxCoeff; c++) {
          const result = generateCombinations(depth + 1, [...current, c]);
          if (result) return result;
        }
        return null;
      };

      const solution = generateCombinations(0, []);

      if (!solution) {
        setBalancerError('Nie udało się zbilansować równania. Sprawdź poprawność wzorów.');
        return;
      }

      // Znajdź NWD aby uprościć współczynniki
      const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
      const gcdAll = solution.reduce((acc, val) => gcd(acc, val));
      const simplifiedCoeffs = solution.map(c => c / gcdAll);

      // Zbuduj wynik
      const formatSide = (compounds: string[], coefficients: number[]): string => {
        return compounds.map((compound, i) => {
          const coeff = coefficients[i];
          return coeff === 1 ? compound : `${coeff}${compound}`;
        }).join(' + ');
      };

      const reactantCoeffs = simplifiedCoeffs.slice(0, reactants.length);
      const productCoeffs = simplifiedCoeffs.slice(reactants.length);

      const balanced = `${formatSide(reactants, reactantCoeffs)} → ${formatSide(products, productCoeffs)}`;
      setBalancedResult(balanced);

    } catch (e) {
      setBalancerError('Błąd parsowania równania. Sprawdź składnię.');
    }
  };

  const tools = [
    { id: 'home', icon: 'fa-home', label: 'Start', color: 'slate' },
    { id: 'calculator', icon: 'fa-calculator', label: 'Kalkulator', color: 'blue' },
    { id: 'stoichiometry', icon: 'fa-scale-balanced', label: 'Stechiometria', color: 'emerald' },
    { id: 'balancer', icon: 'fa-equals', label: 'Bilansowanie', color: 'violet' },
    { id: 'converter', icon: 'fa-arrows-rotate', label: 'Przelicznik', color: 'green' },
    { id: 'formulas', icon: 'fa-square-root-variable', label: 'Wzory', color: 'purple' },
    { id: 'safety', icon: 'fa-shield-halved', label: 'BHP', color: 'red' },
    { id: 'periodic', icon: 'fa-table-cells', label: 'Układ okr.', color: 'amber' },
    { id: 'journal', icon: 'fa-book', label: 'Dziennik', color: 'indigo' },
  ];

  if (isCollapsed) {
    return (
      <div className="w-12 bg-slate-800 border-l border-slate-700 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-600 transition-all mb-4"
          title="Rozwiń panel" aria-label="Rozwiń panel"
        >
          <i className="fa-solid fa-chevron-left"></i>
        </button>
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => { setActiveTool(tool.id as ActiveTool); setIsCollapsed(false); }}
            className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 transition-all ${
              activeTool === tool.id 
                ? `bg-${tool.color}-600 text-white` 
                : 'text-slate-500 hover:text-white hover:bg-slate-700'
            }`}
            title={tool.label}
          >
            <i className={`fa-solid ${tool.icon}`}></i>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[400px] bg-slate-900 border-l border-slate-700 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <i className={`fa-solid ${tools.find(t => t.id === activeTool)?.icon} text-${tools.find(t => t.id === activeTool)?.color}-400`}></i>
          <span className="text-sm font-bold text-white">
            {tools.find(t => t.id === activeTool)?.label}
          </span>
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          title="Zwiń panel" aria-label="Zwiń panel"
        >
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      {/* Tool navigation */}
      <div className="flex gap-1 p-2 bg-slate-850 border-b border-slate-700 overflow-x-auto">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id as ActiveTool)}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTool === tool.id 
                ? `bg-${tool.color}-600 text-white` 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <i className={`fa-solid ${tool.icon} mr-1`}></i>
            {tool.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* HOME */}
        {activeTool === 'home' && (
          <div className="space-y-4">
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <i className="fa-solid fa-flask-vial text-white text-2xl"></i>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Narzędzia Laboratoryjne</h2>
              <p className="text-sm text-slate-400">Wybierz narzędzie z menu powyżej</p>
            </div>

            {/* 🆕 SPECJALNE NARZĘDZIA */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase">Specjalne narzędzia</div>
              <button
                onClick={onOpenCrystallization}
                className="w-full p-4 bg-gradient-to-r from-cyan-900/50 to-blue-900/50 border-2 border-cyan-500/50 rounded-xl hover:border-cyan-400 transition-all flex items-center gap-3"
              >
                <div className="w-12 h-12 bg-cyan-500/30 rounded-lg flex items-center justify-center">
                  <i className="fa-solid fa-snowflake text-cyan-400 text-xl"></i>
                </div>
                <div className="text-left">
                  <div className="font-bold text-cyan-300">Krystalizacja</div>
                  <div className="text-xs text-slate-400">Kalkulator, przewodnik, AI</div>
                </div>
                <i className="fa-solid fa-arrow-right text-cyan-400 ml-auto"></i>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {tools.filter(t => t.id !== 'home').map(tool => (
                <button
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id as ActiveTool)}
                  className={`p-4 bg-slate-800 rounded-xl border border-slate-700 hover:border-${tool.color}-500 transition-all text-left group`}
                >
                  <div className={`w-10 h-10 bg-${tool.color}-600/20 rounded-lg flex items-center justify-center mb-2 group-hover:bg-${tool.color}-600/40`}>
                    <i className={`fa-solid ${tool.icon} text-${tool.color}-400`}></i>
                  </div>
                  <div className="text-sm font-bold text-white">{tool.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CALCULATOR */}
        {activeTool === 'calculator' && (
          <div className="space-y-6">
            {/* Mole calculator */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h3 className="text-sm font-bold text-blue-400 mb-3 flex items-center">
                <i className="fa-solid fa-atom mr-2"></i>
                Kalkulator moli
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Masa [g]</label>
                  <input
                    type="number"
                    value={calcMass}
                    onChange={(e) => setCalcMass(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="np. 58.44"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Masa molowa [g/mol]</label>
                  <input
                    type="number"
                    value={calcMolarMass}
                    onChange={(e) => setCalcMolarMass(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="np. 58.44 (NaCl)"
                  />
                </div>
                <button
                  onClick={calculateMoles}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-500"
                >
                  Oblicz mole
                </button>
                {calcMoles && (
                  <div className="bg-blue-900/30 rounded-lg p-3 border border-blue-500/30">
                    <span className="text-slate-400 text-xs">Liczba moli:</span>
                    <p className="text-xl font-bold text-blue-400 font-mono">{calcMoles} mol</p>
                  </div>
                )}
              </div>
            </div>

            {/* Concentration calculator */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h3 className="text-sm font-bold text-green-400 mb-3 flex items-center">
                <i className="fa-solid fa-flask mr-2"></i>
                Kalkulator stężenia
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Liczba moli [mol]</label>
                  <input
                    type="number"
                    value={calcMoles}
                    onChange={(e) => setCalcMoles(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="np. 0.5"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Objętość [mL]</label>
                  <input
                    type="number"
                    value={calcVolume}
                    onChange={(e) => setCalcVolume(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="np. 500"
                  />
                </div>
                <button
                  onClick={calculateConcentration}
                  className="w-full py-2 bg-green-600 text-white rounded-lg font-bold text-sm hover:bg-green-500"
                >
                  Oblicz stężenie
                </button>
                {calcConcentration && (
                  <div className="bg-green-900/30 rounded-lg p-3 border border-green-500/30">
                    <span className="text-slate-400 text-xs">Stężenie molowe:</span>
                    <p className="text-xl font-bold text-green-400 font-mono">{calcConcentration} M</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STOICHIOMETRY - Kalkulator stechiometryczny */}
        {activeTool === 'stoichiometry' && (
          <div className="space-y-4">
            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-4 mb-4">
              <h4 className="text-sm font-bold text-emerald-400 mb-2">
                <i className="fa-solid fa-scale-balanced mr-2"></i>
                Kalkulator stechiometryczny
              </h4>
              <p className="text-xs text-slate-400">
                Oblicz ilość produktu na podstawie masy reagenta i współczynników stechiometrycznych
              </p>
            </div>

            {/* Wzory */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <label className="text-xs text-slate-400 block mb-2">Reagent (wzór)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stoichReactant}
                  onChange={(e) => setStoichReactant(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white font-mono"
                  placeholder="np. H2SO4"
                />
                <input
                  type="number"
                  value={stoichReactantCoeff}
                  onChange={(e) => setStoichReactantCoeff(e.target.value)}
                  className="w-16 bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-white text-center"
                  placeholder="1"
                  title="Współczynnik reagenta"
                />
              </div>
              {stoichReactant && (
                <p className="text-xs text-emerald-400 mt-1">
                  M = {calculateMolarMass(stoichReactant)?.toFixed(2) || '?'} g/mol
                </p>
              )}
            </div>

            <div className="flex justify-center">
              <i className="fa-solid fa-arrow-down text-emerald-400"></i>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <label className="text-xs text-slate-400 block mb-2">Produkt (wzór)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stoichProduct}
                  onChange={(e) => setStoichProduct(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white font-mono"
                  placeholder="np. H2O"
                />
                <input
                  type="number"
                  value={stoichProductCoeff}
                  onChange={(e) => setStoichProductCoeff(e.target.value)}
                  className="w-16 bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-white text-center"
                  placeholder="1"
                  title="Współczynnik produktu"
                />
              </div>
              {stoichProduct && (
                <p className="text-xs text-emerald-400 mt-1">
                  M = {calculateMolarMass(stoichProduct)?.toFixed(2) || '?'} g/mol
                </p>
              )}
            </div>

            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <label className="text-xs text-slate-400 block mb-2">Masa reagenta [g]</label>
              <input
                type="number"
                value={stoichReactantMass}
                onChange={(e) => setStoichReactantMass(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                placeholder="np. 100"
              />
            </div>

            <button
              onClick={calculateStoichiometry}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-500 transition-all"
            >
              <i className="fa-solid fa-calculator mr-2"></i>
              Oblicz
            </button>

            {stoichResult && (
              <div className="bg-emerald-900/30 rounded-xl p-4 border border-emerald-500/30 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-slate-400">Mole reagenta:</span>
                    <p className="text-lg font-bold text-emerald-400 font-mono">
                      {stoichResult.reactantMoles.toFixed(4)} mol
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400">Mole produktu:</span>
                    <p className="text-lg font-bold text-emerald-400 font-mono">
                      {stoichResult.productMoles.toFixed(4)} mol
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t border-emerald-500/30">
                  <span className="text-xs text-slate-400">Masa produktu:</span>
                  <p className="text-2xl font-bold text-emerald-300 font-mono">
                    {stoichResult.productMass >= 1000 
                      ? `${(stoichResult.productMass/1000).toFixed(3)} kg`
                      : stoichResult.productMass < 1
                        ? `${(stoichResult.productMass*1000).toFixed(2)} mg`
                        : `${stoichResult.productMass.toFixed(3)} g`
                    }
                  </p>
                </div>
              </div>
            )}

            {/* Popularne związki */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h4 className="text-xs font-bold text-slate-400 mb-3">Popularne związki (kliknij aby użyć)</h4>
              <div className="flex flex-wrap gap-2">
                {COMMON_COMPOUNDS.slice(0, 8).map(c => (
                  <button
                    key={c.formula}
                    onClick={() => setStoichReactant(c.formula)}
                    className="px-2 py-1 bg-slate-700 rounded text-xs font-mono text-emerald-400 hover:bg-slate-600"
                    title={`${c.name} (${c.molarMass} g/mol)`}
                  >
                    {c.formula}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BALANCER - Bilansowanie równań */}
        {activeTool === 'balancer' && (
          <div className="space-y-4">
            <div className="bg-violet-900/20 border border-violet-500/30 rounded-xl p-4 mb-4">
              <h4 className="text-sm font-bold text-violet-400 mb-2">
                <i className="fa-solid fa-equals mr-2"></i>
                Bilansowanie równań chemicznych
              </h4>
              <p className="text-xs text-slate-400">
                Wprowadź równanie w formacie: reagenty -{">"} produkty
              </p>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <label className="text-xs text-slate-400 block mb-2">Równanie (niezbilansowane)</label>
              <input
                type="text"
                value={balancerEquation}
                onChange={(e) => setBalancerEquation(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono"
                placeholder="np. H2 + O2 -> H2O"
              />
              <p className="text-xs text-slate-500 mt-2">
                Użyj + do oddzielenia związków, -{">"} lub = do oddzielenia stron
              </p>
            </div>

            <button
              onClick={balanceEquation}
              className="w-full py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-500 transition-all"
            >
              <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
              Zbilansuj równanie
            </button>

            {balancerError && (
              <div className="bg-red-900/30 rounded-xl p-4 border border-red-500/30">
                <p className="text-red-400 text-sm">
                  <i className="fa-solid fa-exclamation-circle mr-2"></i>
                  {balancerError}
                </p>
              </div>
            )}

            {balancedResult && (
              <div className="bg-violet-900/30 rounded-xl p-4 border border-violet-500/30">
                <span className="text-xs text-slate-400">Zbilansowane równanie:</span>
                <p className="text-xl font-bold text-violet-300 font-mono mt-2 text-center">
                  {balancedResult}
                </p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(balancedResult);
                  }}
                  className="w-full mt-3 py-2 bg-violet-700/50 text-violet-300 rounded-lg text-xs hover:bg-violet-700"
                >
                  <i className="fa-solid fa-copy mr-1"></i>
                  Kopiuj do schowka
                </button>
              </div>
            )}

            {/* Przykładowe reakcje */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h4 className="text-xs font-bold text-slate-400 mb-3">Przykładowe reakcje</h4>
              <div className="space-y-2">
                {SAMPLE_REACTIONS.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => setBalancerEquation(r.unbalanced)}
                    className="w-full px-3 py-2 bg-slate-700 rounded-lg text-left hover:bg-slate-600 transition-all"
                  >
                    <span className="text-violet-400 font-mono text-sm">{r.unbalanced}</span>
                    <span className="text-slate-500 text-xs block">{r.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => onSendToChat(`Wyjaśnij jak zbilansować równanie: ${balancerEquation || 'Fe + O2 -> Fe2O3'}. Pokaż krok po kroku metodę algebraiczną i jonowo-elektronową.`)}
              className="w-full py-2 bg-slate-700 text-slate-300 rounded-lg text-sm hover:bg-slate-600"
            >
              <i className="fa-solid fa-robot mr-2"></i>
              Zapytaj AI o szczegóły bilansowania
            </button>
          </div>
        )}

        {/* CONVERTER */}
        {activeTool === 'converter' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h3 className="text-sm font-bold text-green-400 mb-4">Przelicznik jednostek</h3>
              
              {/* Type selector */}
              <div className="flex gap-2 mb-4">
                {Object.entries(UNIT_CONVERSIONS).map(([key, conv]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setConverterType(key as any);
                      setConverterFrom(conv.units[0]);
                      setConverterTo(conv.units[1]);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      converterType === key ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {conv.name}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={converterValue}
                    onChange={(e) => setConverterValue(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                    placeholder="Wartość"
                  />
                  <select
                    value={converterFrom}
                    onChange={(e) => setConverterFrom(e.target.value)}
                    className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                    title="Jednostka źródłowa" aria-label="Jednostka źródłowa"
                  >
                    {UNIT_CONVERSIONS[converterType].units.map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-center">
                  <i className="fa-solid fa-arrow-down text-green-400"></i>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1 bg-green-900/30 border border-green-500/30 rounded-lg px-3 py-2 text-green-400 font-mono font-bold">
                    {convertUnit()}
                  </div>
                  <select
                    value={converterTo}
                    onChange={(e) => setConverterTo(e.target.value)}
                    className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                    title="Jednostka docelowa" aria-label="Jednostka docelowa"
                  >
                    {UNIT_CONVERSIONS[converterType].units.map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FORMULAS */}
        {activeTool === 'formulas' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400 mb-4">Kliknij wzór, aby zapytać AI o szczegóły</p>
            {CHEMISTRY_FORMULAS.map((f, i) => (
              <div
                key={i}
                onClick={() => onSendToChat(`Wyjaśnij szczegółowo wzór: ${f.formula} (${f.name}). Podaj przykłady obliczeniowe.`)}
                className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-purple-500 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-400">{f.name}</span>
                  <span className="text-lg font-mono text-white">{f.formula}</span>
                </div>
                <p className="text-xs text-slate-400">{f.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* SAFETY / BHP */}
        {activeTool === 'safety' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400 mb-4">Piktogramy GHS - kliknij aby dowiedzieć się więcej</p>
            <div className="grid grid-cols-3 gap-3">
              {GHS_CODES.map(ghs => (
                <button
                  key={ghs.code}
                  onClick={() => onSendToChat(`Wyjaśnij szczegółowo piktogram ${ghs.code} (${ghs.name}). Jakie substancje go wymagają? Jakie środki ostrożności?`)}
                  className="p-3 bg-slate-800 rounded-xl border border-slate-700 hover:border-red-500 transition-all flex flex-col items-center"
                >
                  <span className="text-3xl mb-2">{ghs.icon}</span>
                  <span className="text-[10px] text-slate-400 text-center">{ghs.name}</span>
                  <span className="text-[9px] text-slate-500 font-mono">{ghs.code}</span>
                </button>
              ))}
            </div>

            <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 mt-4">
              <h4 className="text-sm font-bold text-red-400 mb-2">
                <i className="fa-solid fa-exclamation-triangle mr-2"></i>
                Zasady BHP w laboratorium
              </h4>
              <ul className="text-xs text-slate-300 space-y-1">
                <li>• Zawsze noś okulary ochronne</li>
                <li>• Pracuj w wyciągu przy substancjach lotnych</li>
                <li>• Nie jedz i nie pij w laboratorium</li>
                <li>• Znaj lokalizację gaśnicy i prysznica</li>
                <li>• Przed użyciem sprawdź kartę charakterystyki (SDS)</li>
              </ul>
            </div>
          </div>
        )}

        {/* PERIODIC TABLE */}
        {activeTool === 'periodic' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400 mb-4">Kliknij pierwiastek, aby zapytać AI</p>
            
            {/* Simplified periodic table - first 36 elements */}
            <div className="grid grid-cols-9 gap-1 text-[9px]">
              {[
                { symbol: 'H', name: 'Wodór', number: 1 },
                { symbol: 'He', name: 'Hel', number: 2 },
                { symbol: 'Li', name: 'Lit', number: 3 },
                { symbol: 'Be', name: 'Beryl', number: 4 },
                { symbol: 'B', name: 'Bor', number: 5 },
                { symbol: 'C', name: 'Węgiel', number: 6 },
                { symbol: 'N', name: 'Azot', number: 7 },
                { symbol: 'O', name: 'Tlen', number: 8 },
                { symbol: 'F', name: 'Fluor', number: 9 },
                { symbol: 'Ne', name: 'Neon', number: 10 },
                { symbol: 'Na', name: 'Sód', number: 11 },
                { symbol: 'Mg', name: 'Magnez', number: 12 },
                { symbol: 'Al', name: 'Glin', number: 13 },
                { symbol: 'Si', name: 'Krzem', number: 14 },
                { symbol: 'P', name: 'Fosfor', number: 15 },
                { symbol: 'S', name: 'Siarka', number: 16 },
                { symbol: 'Cl', name: 'Chlor', number: 17 },
                { symbol: 'Ar', name: 'Argon', number: 18 },
                { symbol: 'K', name: 'Potas', number: 19 },
                { symbol: 'Ca', name: 'Wapń', number: 20 },
                { symbol: 'Fe', name: 'Żelazo', number: 26 },
                { symbol: 'Cu', name: 'Miedź', number: 29 },
                { symbol: 'Zn', name: 'Cynk', number: 30 },
                { symbol: 'Br', name: 'Brom', number: 35 },
                { symbol: 'Ag', name: 'Srebro', number: 47 },
                { symbol: 'I', name: 'Jod', number: 53 },
                { symbol: 'Au', name: 'Złoto', number: 79 },
              ].map(el => (
                <button
                  key={el.symbol}
                  onClick={() => onSendToChat(`Opowiedz szczegółowo o pierwiastku ${el.name} (${el.symbol}, liczba atomowa ${el.number}). Właściwości, zastosowania, związki.`)}
                  className="p-2 bg-slate-800 rounded border border-slate-700 hover:border-amber-500 hover:bg-slate-700 transition-all"
                >
                  <div className="text-amber-400 font-bold text-sm">{el.symbol}</div>
                  <div className="text-slate-500">{el.number}</div>
                </button>
              ))}
            </div>

            <button
              onClick={() => onSendToChat('Pokaż mi pełny układ okresowy pierwiastków z wyjaśnieniem grup i okresów.')}
              className="w-full py-3 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-500"
            >
              <i className="fa-solid fa-table-cells mr-2"></i>
              Pełny układ okresowy (AI)
            </button>
          </div>
        )}

        {/* JOURNAL - Dziennik laboratoryjny */}
        {activeTool === 'journal' && (
          <div className="space-y-4">
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h3 className="text-sm font-bold text-indigo-400 mb-3">
                <i className="fa-solid fa-book mr-2"></i>
                Dziennik laboratoryjny
              </h3>
              
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Tytuł badania</label>
                  <input
                    type="text"
                    value={journal.title}
                    onChange={(e) => onUpdateJournal({ ...journal, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="Tytuł badania"
                  />
                </div>
                
                <div>
                  <label className="text-xs text-slate-400">Badacz</label>
                  <input
                    type="text"
                    value={journal.scientist}
                    onChange={(e) => onUpdateJournal({ ...journal, scientist: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="Imię i nazwisko badacza"
                  />
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400">Sekcje ({journal.sections.length})</label>
                <button
                  onClick={() => onUpdateJournal({
                    ...journal,
                    sections: [...journal.sections, {
                      id: Date.now().toString(),
                      title: 'Nowa sekcja',
                      content: ''
                    }]
                  })}
                  className="text-xs text-indigo-400 hover:text-indigo-300"
                >
                  <i className="fa-solid fa-plus mr-1"></i>Dodaj
                </button>
              </div>
              
              {journal.sections.map((section, i) => (
                <div key={section.id} className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) => {
                      const newSections = [...journal.sections];
                      newSections[i] = { ...section, title: e.target.value };
                      onUpdateJournal({ ...journal, sections: newSections });
                    }}
                    className="w-full bg-transparent text-sm font-bold text-white mb-2 focus:outline-none border-b border-slate-600 pb-1"
                    placeholder="Tytuł sekcji"
                  />
                  <textarea
                    value={section.content}
                    onChange={(e) => {
                      const newSections = [...journal.sections];
                      newSections[i] = { ...section, content: e.target.value };
                      onUpdateJournal({ ...journal, sections: newSections });
                    }}
                    className="w-full bg-slate-900 rounded p-2 text-xs text-slate-300 h-20 resize-none"
                    placeholder="Treść sekcji..."
                  />
                </div>
              ))}
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-500"
            >
              <i className="fa-solid fa-print mr-2"></i>
              Drukuj dziennik
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
